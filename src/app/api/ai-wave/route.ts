import { NextRequest, NextResponse } from "next/server";
import {
  extractJsonObject,
  GEMINI_TEXT_MODEL,
  getGeminiClient,
  isRateLimitError,
} from "@/lib/gemini";
import {
  FACTIONS,
  formatMonthLabel,
  getAdjacentSetFor,
  getRegionSpec,
} from "@/lib/simEngine";
import {
  FactionId,
  GameState,
  RivalProposal,
  RivalProposedActionType,
} from "@/lib/types";

export const runtime = "nodejs";

interface SingleAgentResponse {
  thought: string;
  action: RivalProposedActionType;
  targetHex?: string;
}

function buildDeterministicProposal(
  state: GameState,
  factionId: FactionId
): RivalProposal {
  const cfg = FACTIONS[factionId];
  const runtime = state.factions[factionId];
  const adj = Array.from(getAdjacentSetFor(state, factionId));

  // Prefer affordable adjacent hexes, prioritizing Southeast Asia neutral ground when reachable
  const affordable = adj
    .map((hex) => ({ hex, spec: getRegionSpec(hex, factionId) }))
    .filter((item) => runtime.funds >= item.spec.cost)
    .sort((a, b) => b.spec.comp - a.spec.comp);

  if (affordable.length > 0 && (state.monthIndex % 2 === 0 || runtime.funds >= 12)) {
    const pick = affordable[0];
    return {
      factionId,
      thought: `Expanding a Data Center into ${pick.spec.region} for +${pick.spec.comp} Compute.`,
      action: "build_data_center",
      targetHex: pick.hex,
    };
  }

  if (runtime.funds < 6) {
    return {
      factionId,
      thought: `Pitching Investors to refill Funds before the next Data Center push.`,
      action: "pitch_investors",
    };
  }

  if (runtime.trust < 65) {
    return {
      factionId,
      thought: `Pacing our release cadence to keep Public Trust high.`,
      action: "pace_frontier",
    };
  }

  const idx = (state.monthIndex + factionId.length) % cfg.defaultThoughts.length;
  return {
    factionId,
    thought: cfg.defaultThoughts[idx],
    action: "research_push",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { state?: GameState };
    const state = body?.state;
    if (!state || !state.factions) {
      return NextResponse.json(
        { error: "Missing game state" },
        { status: 400 }
      );
    }

    const activeRivals = (Object.keys(FACTIONS) as FactionId[]).filter(
      (id) => id !== state.mySeat && !state.factions[id]?.mergedInto
    );

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json({
        mode: "deterministic_fallback",
        proposals: activeRivals.map((id) =>
          buildDeterministicProposal(state, id)
        ),
      });
    }

    const monthLabel = formatMonthLabel(state.monthIndex);
    const playerCfg = FACTIONS[state.mySeat];

    // 7 Parallel Gemini Agents via Promise.all
    try {
      const proposals = await Promise.all(
        activeRivals.map(async (id): Promise<RivalProposal> => {
          const cfg = FACTIONS[id];
          const rt = state.factions[id];
          const adjOptions = Array.from(getAdjacentSetFor(state, id))
            .slice(0, 6)
            .map((hex) => {
              const spec = getRegionSpec(hex, id);
              return `${hex} (${spec.region}, cost $${spec.cost}B, +${spec.comp} Compute)`;
            });

          const prompt = `You are ${cfg.leader}, leader of ${cfg.name} in a playful Silicon Valley strategy game (${monthLabel}).
Your stats: Funds $${rt.funds}B, Compute ${rt.compute}, Public Trust ${rt.trust}%, Breakthrough ${rt.breakthrough}%.
Human player is ${playerCfg.leader} (${playerCfg.name}) with Breakthrough ${state.breakthrough}%, Public Trust ${state.trust}%.
Legal adjacent Data Center hexes you can build on: ${adjOptions.length ? adjOptions.join("; ") : "None"}.

STRICT ZERO-ACRONYM RULE: Never use DC, PF, HR, VCs, CN, US, EU, SEA. Use full words (Data Center, Compute, Investors, China, America, Europe, Southeast Asia).
Pick ONE legal action:
- "build_data_center" (ONLY if you pick an exact hex from the legal adjacent list AND have enough Funds)
- "pitch_investors"
- "pace_frontier"
- "research_push"

Return ONLY valid JSON:
{"thought": "1 witty sentence (max 15 words) in character", "action": "build_data_center" | "pitch_investors" | "pace_frontier" | "research_push", "targetHex": "c,r or omit"}`;

          const res = await ai.models.generateContent({
            model: GEMINI_TEXT_MODEL,
            contents: prompt,
            config: {
              temperature: 0.7,
              responseMimeType: "application/json",
            },
          });

          const parsed = extractJsonObject<SingleAgentResponse>(res.text || "");
          if (!parsed || !parsed.action) {
            return buildDeterministicProposal(state, id);
          }

          return {
            factionId: id,
            thought: parsed.thought || cfg.defaultThoughts[0],
            action: parsed.action,
            targetHex: parsed.targetHex,
          };
        })
      );

      return NextResponse.json({
        mode: "parallel_7_agents",
        proposals,
      });
    } catch (err) {
      // Automatic single-call batched fallback on 429 rate limit
      if (isRateLimitError(err)) {
        try {
          const summaryLines = activeRivals.map((id) => {
            const cfg = FACTIONS[id];
            const rt = state.factions[id];
            const adj = Array.from(getAdjacentSetFor(state, id))
              .slice(0, 3)
              .map((h) => `${h}($${getRegionSpec(h, id).cost}B)`)
              .join(", ");
            return `- ${id} (${cfg.leader}, ${cfg.name}): Funds $${rt.funds}B, Compute ${rt.compute}, Adjacent=[${adj}]`;
          });

          const batchPrompt = `Playful Silicon Valley AI Race (${monthLabel}). Generate one legal move and 1-sentence witty thought (zero acronyms!) for each rival company below:
${summaryLines.join("\n")}
Return ONLY JSON: { "proposals": [ { "factionId": "...", "thought": "...", "action": "build_data_center|pitch_investors|pace_frontier|research_push", "targetHex": "optional c,r" } ] }`;

          const batchRes = await ai.models.generateContent({
            model: GEMINI_TEXT_MODEL,
            contents: batchPrompt,
            config: {
              temperature: 0.6,
              responseMimeType: "application/json",
            },
          });

          const parsedBatch = extractJsonObject<{
            proposals?: RivalProposal[];
          }>(batchRes.text || "");

          if (parsedBatch?.proposals?.length) {
            return NextResponse.json({
              mode: "batched_429_fallback",
              proposals: parsedBatch.proposals,
            });
          }
        } catch (batchErr) {
          console.error("[ai-wave] batch fallback failed:", batchErr);
        }
      }

      console.error("[ai-wave] parallel error, using deterministic fallback:", err);
      return NextResponse.json({
        mode: "deterministic_fallback",
        proposals: activeRivals.map((id) =>
          buildDeterministicProposal(state, id)
        ),
      });
    }
  } catch (err) {
    console.error("[ai-wave] fatal:", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
