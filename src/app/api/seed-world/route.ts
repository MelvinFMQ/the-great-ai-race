import { NextResponse } from "next/server";
import { extractJsonObject, GEMINI_TEXT_MODEL, getGeminiClient } from "@/lib/gemini";
import { DEFAULT_WORLD_SEED } from "@/lib/simEngine";
import { WorldSeedSnapshot } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const ai = getGeminiClient();
  if (!ai) {
    return NextResponse.json(DEFAULT_WORLD_SEED);
  }

  try {
    const prompt = `You are grounding a lighthearted, playful Silicon Valley strategy game called "The Great AI Race (2026 -> 2035)" using live Google Search results.
Find today's latest AI & semiconductor headlines and approximate current stock prices for NVIDIA, Google (Alphabet), TSMC, and Alibaba.
STRICT ZERO-ACRONYM RULE: Never use acronyms like DC, PF, HR, OPS, VCs, RSI, UBI, CN, US, EU, SEA. Use full plain-English words (Data Center, Compute, Investors, China, America, Europe, Southeast Asia).

Return ONLY a valid JSON object matching this schema:
{
  "startingDateLabel": "short string, e.g. January 2026 (120 months until 2035)",
  "electricityVsChips": "1 short sentence comparing China cheap electricity ($3B) vs America top chips ($7B) grounded in current news",
  "neutralGround": "1 short sentence about Southeast Asia neutral Data Centers ($5B, +16 Compute)",
  "marketBaseline": "e.g. NVIDIA $144 • Google $193 • Alibaba $108",
  "stocks": [
    { "company": "NVIDIA", "price": "$...", "change": "+...%" },
    { "company": "Google", "price": "$...", "change": "+...%" },
    { "company": "TSMC", "price": "$...", "change": "+...%" },
    { "company": "Alibaba", "price": "$...", "change": "+...%" }
  ],
  "leadHeadline": "Playful newspaper headline in ALL CAPS (max 10 words)",
  "leadBody": "2 playful sentences summarizing the real-world AI race starting today"
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.4,
      },
    });

    const parsed = extractJsonObject<Partial<WorldSeedSnapshot>>(
      response.text || ""
    );

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .map((c) => c.web?.title || c.web?.uri)
      .filter((s): s is string => Boolean(s))
      .slice(0, 4);

    if (!parsed || !parsed.leadHeadline) {
      return NextResponse.json({
        ...DEFAULT_WORLD_SEED,
        groundedWithSearch: true,
        sources,
      });
    }

    const merged: WorldSeedSnapshot = {
      startingDateLabel:
        parsed.startingDateLabel || DEFAULT_WORLD_SEED.startingDateLabel,
      electricityVsChips:
        parsed.electricityVsChips || DEFAULT_WORLD_SEED.electricityVsChips,
      neutralGround: parsed.neutralGround || DEFAULT_WORLD_SEED.neutralGround,
      marketBaseline:
        parsed.marketBaseline || DEFAULT_WORLD_SEED.marketBaseline,
      stocks:
        Array.isArray(parsed.stocks) && parsed.stocks.length >= 2
          ? parsed.stocks.slice(0, 4)
          : DEFAULT_WORLD_SEED.stocks,
      leadHeadline: parsed.leadHeadline || DEFAULT_WORLD_SEED.leadHeadline,
      leadBody: parsed.leadBody || DEFAULT_WORLD_SEED.leadBody,
      groundedWithSearch: true,
      sources,
    };

    return NextResponse.json(merged);
  } catch (err) {
    console.error("[seed-world] fallback:", err);
    return NextResponse.json(DEFAULT_WORLD_SEED);
  }
}
