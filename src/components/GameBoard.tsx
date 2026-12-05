"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  advanceMonth,
  applyPlayerAction,
  applyVideoCallVerdict,
  buildPlayerDataCenter,
  computeMonthlyOperatingNet,
  FACTION_ORDER,
  FACTIONS,
  formatMonthLabel,
  getAdjacentSetFor,
  unlockSkill,
  validateAndApplyRivalProposals,
} from "@/lib/simEngine";
import {
  BoardFxEvent,
  FactionId,
  GameState,
  PlayerActionKind,
  RivalProposal,
  VideoCallVerdict,
  WorldSeedSnapshot,
} from "@/lib/types";
import { Civ5Medallion } from "./Civ5Medallion";
import { EndGameModal } from "./EndGameModal";
import { HexWorldMap } from "./HexWorldMap";
import {
  EditorialCartoonFallback,
  NewsAnchorSprite,
} from "./NewsMediaWidgets";
import { SkillTreePanel } from "./SkillTreePanel";
import { VideoCallModal } from "./VideoCallModal";

interface GameBoardProps {
  initialState: GameState;
  seed: WorldSeedSnapshot;
  onRestart: (seat: FactionId) => void;
  onReturnToLobby: () => void;
}

const LEADER_TTS_VOICE: Record<FactionId, string> = {
  openai: "Puck",
  xai: "Fenrir",
  deepmind: "Charon",
  anthropic: "Orus",
  deepseek: "Alnilam",
  meta: "Enceladus",
};

interface ActionCardDef {
  id: string;
  kind: PlayerActionKind;
  icon: string;
  title: string;
  cost: number;
  gainText: string;
  customHeadline?: string;
}

const ACTION_DECK: ActionCardDef[] = [
  {
    id: "raise_vc",
    kind: "raise",
    icon: "💰",
    title: "Pitch Investors",
    cost: 0,
    gainText: "+$12B Funds • +20 Talent",
  },
  {
    id: "pace_safety",
    kind: "pace",
    icon: "🕊️",
    title: "Pace the Frontier",
    cost: 0,
    gainText: "+18% Public Trust (Calms fears)",
  },
  {
    id: "poach_lab",
    kind: "honeypot",
    icon: "🕵️",
    title: "Sneaky Talent Poach",
    cost: 4,
    gainText: "+40 Talent & +6% Breakthrough",
  },
  {
    id: "sovereign_fund",
    kind: "raise",
    icon: "🏦",
    title: "Sovereign Wealth Deal",
    cost: 0,
    gainText: "+$12B Funds • +20 Talent",
    customHeadline: "secures a blockbuster Sovereign Wealth AI infrastructure round!",
  },
  {
    id: "senate_hearing",
    kind: "pace",
    icon: "🏛️",
    title: "Senate Safety Hearing",
    cost: 0,
    gainText: "+18% Public Trust (Wins regulators)",
    customHeadline: "testifies on frontier AI safety, winning over regulators and the public!",
  },
  {
    id: "acquihire",
    kind: "honeypot",
    icon: "🏢",
    title: "Acqui-Hire Startup",
    cost: 4,
    gainText: "+40 Talent & +6% Breakthrough",
    customHeadline: "acqui-hires a stealth frontier lab in an aggressive talent blitz!",
  },
  {
    id: "enterprise_cloud",
    kind: "raise",
    icon: "☁️",
    title: "Enterprise Cloud Lock-In",
    cost: 0,
    gainText: "+$12B Funds • +20 Talent",
    customHeadline: "locks in multi-billion enterprise AI cloud contracts!",
  },
  {
    id: "open_weights",
    kind: "pace",
    icon: "🌐",
    title: "Open-Source Safety Drop",
    cost: 0,
    gainText: "+18% Public Trust (Dev love)",
    customHeadline: "releases open safety evals to cheers across the AI community!",
  },
  {
    id: "benchmark_blitz",
    kind: "honeypot",
    icon: "🚀",
    title: "Frontier Benchmark Blitz",
    cost: 4,
    gainText: "+40 Talent & +6% Breakthrough",
    customHeadline: "pushes an aggressive all-nighter benchmark sprint that rattles rivals!",
  },
];

export function GameBoard({
  initialState,
  seed,
  onRestart,
  onReturnToLobby,
}: GameBoardProps) {
  const [state, setState] = useState<GameState>(initialState);
  const [selectedKey, setSelectedKey] = useState<string>(() => {
    const firstAdj = Array.from(
      getAdjacentSetFor(initialState, initialState.mySeat)
    )[0];
    return firstAdj || FACTIONS[initialState.mySeat].hqHex;
  });
  const [fxEvents, setFxEvents] = useState<BoardFxEvent[]>([]);
  const [advancingTurn, setAdvancingTurn] = useState(false);
  const [activeTurnInfo, setActiveTurnInfo] = useState<{
    factionId: FactionId;
    text: string;
    focusHex?: string | null;
    actionBadge?: string;
    actionIcon?: string;
  } | null>(null);
  const [voiceOn, setVoiceOn] = useState(true);
  const [anchorSpeaking, setAnchorSpeaking] = useState(false);
  const [loadingPaperImg, setLoadingPaperImg] = useState(false);

  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callPartner, setCallPartner] = useState<FactionId | null>(null);
  const [callTitle, setCallTitle] = useState("Board of Directors Call");
  const [actionHand, setActionHand] = useState<ActionCardDef[]>(() =>
    ACTION_DECK.slice(0, 3)
  );
  const [deckCursor, setDeckCursor] = useState<number>(3);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSpokenRef = useRef<string>("");

  useEffect(() => {
    setState(initialState);
    const firstAdj = Array.from(
      getAdjacentSetFor(initialState, initialState.mySeat)
    )[0];
    setSelectedKey(firstAdj || FACTIONS[initialState.mySeat].hqHex);
  }, [initialState]);

  const pushFx = useCallback((hexKey: string, color: string, label: string) => {
    const id = `${hexKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFxEvents((prev) => [...prev, { id, hexKey, color, label }]);
    setTimeout(() => {
      setFxEvents((prev) => prev.filter((e) => e.id !== id));
    }, 2300);
  }, []);

  const pickNaturalBrowserVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const preferred = [
      (v: SpeechSynthesisVoice) =>
        /natural|neural/i.test(v.name) && /^en/i.test(v.lang),
      (v: SpeechSynthesisVoice) =>
        /google us english|google uk english/i.test(v.name),
      (v: SpeechSynthesisVoice) =>
        /aria|jenny|guy|samantha|ava|daniel/i.test(v.name) &&
        /^en/i.test(v.lang),
      (v: SpeechSynthesisVoice) => /^en-US/i.test(v.lang),
    ];
    for (const matcher of preferred) {
      const hit = voices.find(matcher);
      if (hit) return hit;
    }
    return voices[0] || null;
  }, []);

  const speakLine = useCallback(
    async (text: string, force = false, voiceName = "Kore") => {
      if ((!voiceOn && !force) || !text) return;
      if (!force && text === lastSpokenRef.current) return;
      lastSpokenRef.current = text;
      setAnchorSpeaking(true);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voiceName }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          fallbackToBrowserSpeech?: boolean;
        };

        if (data.audioBase64 && data.mimeType) {
          if (audioRef.current) {
            audioRef.current.pause();
          }
          const audio = new Audio(
            `data:${data.mimeType};base64,${data.audioBase64}`
          );
          audioRef.current = audio;
          await new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              setAnchorSpeaking(false);
              resolve();
            };
            const safetyTimer = setTimeout(finish, 9000);
            audio.onended = () => {
              clearTimeout(safetyTimer);
              finish();
            };
            audio.onerror = () => {
              clearTimeout(safetyTimer);
              finish();
            };
            audio.play().catch(() => {
              clearTimeout(safetyTimer);
              finish();
            });
          });
          return;
        }

        if (
          data.fallbackToBrowserSpeech &&
          typeof window !== "undefined" &&
          "speechSynthesis" in window
        ) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          const bestVoice = pickNaturalBrowserVoice();
          if (bestVoice) utter.voice = bestVoice;
          utter.rate = 1.02;
          utter.pitch = 1.02;
          await new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              setAnchorSpeaking(false);
              resolve();
            };
            const safetyTimer = setTimeout(finish, 7500);
            utter.onend = () => {
              clearTimeout(safetyTimer);
              finish();
            };
            utter.onerror = () => {
              clearTimeout(safetyTimer);
              finish();
            };
            window.speechSynthesis.speak(utter);
          });
          return;
        }
        setAnchorSpeaking(false);
      } catch {
        setAnchorSpeaking(false);
      }
    },
    [voiceOn, pickNaturalBrowserVoice]
  );

  const refreshFrontpageImage = useCallback(
    async (
      headline: string,
      summary: string,
      monthLabel?: string,
      turnEvents?: string[]
    ) => {
      setLoadingPaperImg(true);
      try {
        const res = await fetch("/api/frontpage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ headline, summary, monthLabel, turnEvents }),
        });
        const data = (await res.json()) as {
          headline?: string | null;
          body?: string | null;
          imageDataUrl?: string | null;
        };
        if (data.headline || data.body || data.imageDataUrl) {
          setState((prev) => ({
            ...prev,
            newspaper: {
              ...prev.newspaper,
              edition:
                data.headline || data.body
                  ? prev.newspaper.edition + 1
                  : prev.newspaper.edition,
              headline: data.headline || prev.newspaper.headline,
              body: data.body || prev.newspaper.body,
              imageDataUrl: data.imageDataUrl || prev.newspaper.imageDataUrl,
            },
          }));
        }
      } catch {
        // Keep existing image
      } finally {
        setLoadingPaperImg(false);
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/room", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode: state.roomCode, state }),
      signal: controller.signal,
    }).catch(() => {});
    return () => controller.abort();
  }, [state.monthIndex, state.roomCode, state.newspaper.edition, state]);

  useEffect(() => {
    refreshFrontpageImage(
      initialState.newspaper.headline,
      initialState.newspaper.body
    );
  }, [initialState, refreshFrontpageImage]);

  const myFaction = FACTIONS[state.mySeat];
  const isGameOver = state.status !== "playing";
  const operating = computeMonthlyOperatingNet(state);

  const handleBuildDataCenter = (targetHexKey: string) => {
    const res = buildPlayerDataCenter(state, targetHexKey);
    if (!res.built) return;
    setState(res.state);
    pushFx(
      targetHexKey,
      myFaction.color,
      `${myFaction.first} built Data Center (+${res.spec.comp})`
    );
    speakLine(res.state.tvHeadline);
  };

  const handleAction = (card: ActionCardDef, slotIndex: number) => {
    const res = applyPlayerAction(state, card.kind);
    const headline = card.customHeadline
      ? `${myFaction.name} ${card.customHeadline}`
      : res.state.tvHeadline;
    setState({ ...res.state, tvHeadline: headline });
    speakLine(headline);

    // Replace the used action card with the next card from the rotating Executive Deck
    const nextCard = ACTION_DECK[deckCursor % ACTION_DECK.length];
    setActionHand((prev) =>
      prev.map((c, i) => (i === slotIndex ? nextCard : c))
    );
    setDeckCursor((c) => c + 1);

    if (res.scandalTriggered) {
      refreshFrontpageImage(
        res.state.newspaper.headline,
        res.state.newspaper.body
      );
    }
  };

  const handleUnlockSkill = (skillId: string) => {
    const res = unlockSkill(state, skillId);
    if (!res.unlocked) return;
    setState(res.state);
    speakLine(res.state.tvHeadline);
  };

  const handleNextMonth = async () => {
    if (isGameOver || advancingTurn) return;
    setAdvancingTurn(true);
    setActiveTurnInfo(null);

    try {
      const stepped = advanceMonth(state);
      setState(stepped);

      if (stepped.status !== "playing") {
        setAdvancingTurn(false);
        return;
      }

      const res = await fetch("/api/ai-wave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: stepped }),
      });
      const data = (await res.json()) as { proposals?: RivalProposal[] };
      const proposals = data.proposals || [];

      let workingState = stepped;
      const monthTurnSummaries: string[] = [
        `${myFaction.leader} (${myFaction.name}): ${state.tvHeadline}`,
      ];

      const actionNameMap: Record<string, string> = {
        build_data_center: "Data Center Expansion",
        research_push: "Frontier Research Push (+1% Brk)",
        pitch_investors: "Pitched Investors (+$5B Funds)",
        pace_frontier: "Paced the Frontier (+6% Trust)",
        raise_funds: "Investor Fundraising (+$5B)",
        safety_pledge: "Public Safety Pledge (+6% Trust)",
      };
      const actionIconMap: Record<string, string> = {
        build_data_center: "🏗️",
        research_push: "🧪",
        pitch_investors: "💰",
        pace_frontier: "🕊️",
        raise_funds: "💰",
        safety_pledge: "🕊️",
      };

      // 1. Pre-compute all rival turns so we can prefetch ALL Gemini TTS audio in parallel!
      const preparedSteps: Array<{
        factionId: FactionId;
        afterState: GameState;
        turnText: string;
        spokenMove: string;
        focusHex: string;
        actionLabel: string;
        actionIcon: string;
        fxHex: string;
        fxLabel: string;
        color: string;
        voiceName: string;
      }> = [];

      for (const proposal of proposals) {
        const rf = FACTIONS[proposal.factionId];
        if (!rf || proposal.factionId === workingState.mySeat) continue;
        if (workingState.factions[proposal.factionId]?.mergedInto) continue;

        const { state: afterOne, outcomes } = validateAndApplyRivalProposals(
          workingState,
          [proposal]
        );
        workingState = afterOne;
        const o = outcomes[0];
        const actionLabel =
          (o && actionNameMap[o.appliedAction]) || "Strategic Move";
        const actionIcon = (o && actionIconMap[o.appliedAction]) || "⚡";

        const turnText =
          o && o.builtHex && o.computeGain
            ? `${rf.first} (${rf.name}) started Data Center in ${o.builtRegion || "the Frontier"} (+${o.computeGain} Compute)`
            : `${rf.first} (${rf.name}): ${actionLabel}`;

        const spokenMove =
          o && o.builtHex && o.computeGain
            ? `${rf.leader} breaks ground on a ${rf.name} Data Center in ${o.builtRegion || "the Frontier"}!`
            : `${rf.leader} at ${rf.name} executes ${actionLabel.replace(/\s*\(.*?\)/g, "")}.`;

        monthTurnSummaries.push(turnText);
        preparedSteps.push({
          factionId: proposal.factionId,
          afterState: afterOne,
          turnText,
          spokenMove,
          focusHex: o?.builtHex || rf.hqHex,
          actionLabel,
          actionIcon,
          fxHex: o?.builtHex || rf.hqHex,
          fxLabel:
            o && o.builtHex && o.computeGain
              ? `${rf.first} built Data Center (+${o.computeGain})`
              : `${rf.first}: ${actionLabel}`,
          color: rf.color,
          voiceName: LEADER_TTS_VOICE[proposal.factionId] || "Puck",
        });
      }

      // 2. Kick off ALL /api/tts fetches in PARALLEL right now!
      type TtsPayload = {
        audioBase64?: string;
        mimeType?: string;
        fallbackToBrowserSpeech?: boolean;
      };
      const ttsPrefetches: Array<Promise<TtsPayload>> = voiceOn
        ? preparedSteps.map((step) =>
            fetch("/api/tts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: step.spokenMove,
                voiceName: step.voiceName,
              }),
            })
              .then((r) => r.json() as Promise<TtsPayload>)
              .catch((): TtsPayload => ({ fallbackToBrowserSpeech: true }))
          )
        : [];

      // 3. Play each rival's visual animation + prefetched TTS strictly in SEQUENCE!
      for (let i = 0; i < preparedSteps.length; i++) {
        const step = preparedSteps[i];
        setActiveTurnInfo({
          factionId: step.factionId,
          text: step.turnText,
          focusHex: step.focusHex,
          actionBadge: step.actionLabel,
          actionIcon: step.actionIcon,
        });
        setState(step.afterState);
        pushFx(step.fxHex, step.color, step.fxLabel);

        const prefetch = ttsPrefetches[i];
        if (voiceOn && prefetch) {
          const ttsData = await prefetch;
          setAnchorSpeaking(true);
          if (ttsData.audioBase64 && ttsData.mimeType) {
            if (audioRef.current) audioRef.current.pause();
            const audio = new Audio(
              `data:${ttsData.mimeType};base64,${ttsData.audioBase64}`
            );
            audioRef.current = audio;
            await new Promise<void>((resolve) => {
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                setAnchorSpeaking(false);
                resolve();
              };
              const timer = setTimeout(finish, 9000);
              audio.onended = () => {
                clearTimeout(timer);
                finish();
              };
              audio.onerror = () => {
                clearTimeout(timer);
                finish();
              };
              audio.play().catch(() => {
                clearTimeout(timer);
                finish();
              });
            });
          } else if (
            ttsData.fallbackToBrowserSpeech &&
            typeof window !== "undefined" &&
            "speechSynthesis" in window
          ) {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(step.spokenMove);
            const bestVoice = pickNaturalBrowserVoice();
            if (bestVoice) utter.voice = bestVoice;
            await new Promise<void>((resolve) => {
              let done = false;
              const finish = () => {
                if (done) return;
                done = true;
                setAnchorSpeaking(false);
                resolve();
              };
              const timer = setTimeout(finish, 7000);
              utter.onend = () => {
                clearTimeout(timer);
                finish();
              };
              utter.onerror = () => {
                clearTimeout(timer);
                finish();
              };
              window.speechSynthesis.speak(utter);
            });
          } else {
            setAnchorSpeaking(false);
          }
          await new Promise((r) => setTimeout(r, 250));
        } else {
          await new Promise((r) => setTimeout(r, 1100));
        }
      }

      // Have Gemini summarize all 5 players' moves on the front page of The Daily Prompt
      refreshFrontpageImage(
        workingState.newspaper.headline,
        workingState.newspaper.body,
        formatMonthLabel(workingState.monthIndex),
        monthTurnSummaries
      );
    } catch {
      // Already stepped month safely
    } finally {
      setActiveTurnInfo(null);
      setAdvancingTurn(false);
    }
  };

  const openVideoCall = (partner: FactionId | null, title: string) => {
    setCallPartner(partner);
    setCallTitle(title);
    setCallModalOpen(true);
  };

  const handleVerdictApplied = (verdict: VideoCallVerdict) => {
    const next = applyVideoCallVerdict(state, verdict, callPartner);
    setState(next);
    if (callPartner && verdict.mergerAccepted && !verdict.jailbreakDetected) {
      const pf = FACTIONS[callPartner];
      pushFx(pf.hqHex, myFaction.color, `Merged with ${pf.first}!`);
      refreshFrontpageImage(next.newspaper.headline, next.newspaper.body);
    }
  };

  const stockTickerText = seed.stocks
    .slice(0, 2)
    .map((s) => `${s.company} ${s.price} ${s.change}`)
    .join(" • ");

  return (
    <div
      className="w-full h-full flex-1 flex flex-col min-h-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #1d2f44 0%, #172638 100%)",
      }}
    >
      {/* CIV V ART DECO NAVY & GOLD TOP RESOURCE RIBBON */}
      <header className="civ-topbar px-3 py-1.5 flex items-center justify-between gap-2 shrink-0 text-white">
        <div
          className="flex items-center gap-2 pr-3 pl-1 py-0.5 rounded-full border-2 border-amber-400 shrink-0"
          style={{ backgroundColor: "rgba(255,253,247,0.96)" }}
        >
          <Civ5Medallion faction={myFaction} sizeClass="w-8 h-8" />
          <div className="leading-tight">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-black uppercase px-1.5 rounded bg-amber-600 text-white">
                YOU
              </span>
              <span className="civ-serif text-xs font-black text-slate-900">
                {myFaction.leader}
              </span>
            </div>
            <div
              className="text-[11px] font-bold"
              style={{ color: myFaction.color }}
            >
              {myFaction.name}
            </div>
          </div>
        </div>

        {/* PROMINENT TOP TIMELINE + SINGLE-ROW RESOURCE COUNTERS */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold tabular-nums min-w-0 overflow-x-auto">
          <div className="px-3 py-1 rounded-xl bg-amber-500/25 border-2 border-amber-400 text-amber-100 flex flex-col justify-center shrink-0 min-w-[154px] shadow">
            <div className="flex items-center justify-between gap-2 text-xs font-black whitespace-nowrap">
              <span>📅 {formatMonthLabel(state.monthIndex).split(" (")[0]}</span>
              <span className="text-[10px] text-amber-300">
                Mo {state.monthIndex + 1}/120
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-900/90 overflow-hidden mt-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                style={{
                  width: `${Math.max(3, Math.round(((state.monthIndex + 1) / 120) * 100))}%`,
                }}
              />
            </div>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-amber-500/50 text-amber-200 whitespace-nowrap shrink-0"
            title={`Data Centers: +$${operating.dataCenterRevenue}B | Skills: +$${operating.skillRevenue}B | Base: +$${operating.leaderRevenue}B | Burn: -$${operating.monthlyBurn}B`}
          >
            🪙 <span className="text-white">${state.funds.toFixed(1)}B</span>{" "}
            <span
              className={`text-[10px] ${
                operating.netMonthly >= 0 ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              ({operating.netMonthly >= 0 ? "+" : ""}
              {operating.netMonthly.toFixed(1)}/m)
            </span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-indigo-400/50 text-indigo-200 whitespace-nowrap shrink-0"
            title="Engineering & Research Talent"
          >
            👩‍💻 Talent: <span className="text-white">{state.talent}</span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-sky-400/50 text-sky-200 whitespace-nowrap shrink-0"
            title="Total Compute Capacity"
          >
            ⚡ Compute: <span className="text-white">{state.compute}</span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-teal-400/50 text-teal-200 whitespace-nowrap shrink-0"
            title="Accumulated Research Points"
          >
            📜 Res: <span className="text-white">{state.research}</span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-emerald-400/50 text-emerald-200 whitespace-nowrap shrink-0"
            title="Public Trust (0% = Uprising, 98% + UBI = Peace Win)"
          >
            💚 Trust: <span className="text-white">{state.trust}%</span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-rose-400/50 text-rose-200 whitespace-nowrap shrink-0"
            title="Board of Directors Trust (0% = Boardroom Coup)"
          >
            🏛️ Board: <span className="text-white">{state.board}%</span>
          </div>
          <div
            className="px-2 py-1 rounded-lg bg-slate-900/70 border border-amber-300/60 text-amber-200 whitespace-nowrap shrink-0"
            title="Superintelligence Breakthrough Progress (100% = Win)"
          >
            ✨ AGI: <span className="text-white">{state.breakthrough}%</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs shrink-0">
          <span
            className={`px-2 py-1 rounded-lg border font-extrabold ${
              state.turnActionUsed
                ? "bg-amber-400/20 border-amber-400 text-amber-200"
                : "bg-emerald-500/20 border-emerald-400 text-emerald-200"
            }`}
          >
            {state.turnActionUsed ? "Hit Next Month →" : "1 Action Ready"}
          </span>
          <button
            type="button"
            disabled={isGameOver}
            onClick={() => openVideoCall(null, "Board of Directors Call")}
            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 border-b-2 border-rose-900 disabled:opacity-45 text-white font-extrabold cursor-pointer"
          >
            🎥 Video Call Board
          </button>
        </div>
      </header>

      {/* MAIN GAME ARENA */}
      <div className="w-full max-w-[1540px] mx-auto p-2 flex-1 flex flex-col gap-2 min-h-0 overflow-hidden">
        {/* CRISIS / WARNING BANNER */}
        {(state.warningMessage || state.statusMessage) && (
          <div className="rounded-xl border-2 border-rose-500 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 flex items-center justify-between gap-2 shrink-0">
            <span>{state.statusMessage || state.warningMessage}</span>
            <div className="flex items-center gap-2 shrink-0">
              {!isGameOver && (
                <button
                  type="button"
                  onClick={() => openVideoCall(null, "Emergency Crisis Call")}
                  className="px-2.5 py-0.5 rounded-lg bg-rose-600 text-white cursor-pointer"
                >
                  Defend on Video Call
                </button>
              )}
              <button
                type="button"
                onClick={() => onRestart(state.mySeat)}
                className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white cursor-pointer"
              >
                Play Again
              </button>
            </div>
          </div>
        )}

        {/* 3-COLUMN GAME WORKSPACE (LOCKED SINGLE VIEWPORT) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2 overflow-hidden">
          {/* LEFT COLUMN (3 COLS): LIVE NEWS TV + THE DAILY PROMPT + DATA CENTER BUILDER */}
          <aside className="lg:col-span-3 flex flex-col gap-2 min-h-0 overflow-hidden">
            <div className="civ-panel rounded-2xl p-2.5 flex-1 flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
              {/* AI INFLUENCER LIVESTREAM */}
              <div className="rounded-xl border border-fuchsia-500/40 bg-slate-950 text-white overflow-hidden shrink-0 shadow-md">
                <div className="px-2.5 py-1 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-fuchsia-950/90 to-slate-900">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-1.5 py-0.5 rounded bg-rose-600 text-[9px] font-black uppercase tracking-wider animate-pulse">
                      LIVE
                    </span>
                    <span className="text-[11px] font-black tracking-tight text-white truncate">
                      AI Influencer • @AIGodMode
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakLine(state.tvHeadline, true)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold cursor-pointer"
                    >
                      ▶ Speak
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          voiceOn &&
                          typeof window !== "undefined" &&
                          "speechSynthesis" in window
                        ) {
                          window.speechSynthesis.cancel();
                          setAnchorSpeaking(false);
                        }
                        setVoiceOn((v) => !v);
                      }}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 border border-white/20 text-amber-200 font-bold cursor-pointer"
                    >
                      {voiceOn ? "🔊 ON" : "🔇 Mute"}
                    </button>
                  </div>
                </div>
                <div className="p-2 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full p-0.5 ring-2 ring-fuchsia-400/80 shrink-0">
                      <NewsAnchorSprite speaking={anchorSpeaking} />
                    </div>
                    <div className="text-xs font-bold leading-snug text-slate-100 line-clamp-3">
                      &ldquo;{state.tvHeadline}&rdquo;
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px] font-mono text-fuchsia-200/80">
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-1 h-2 rounded-full bg-fuchsia-400 wave-bar" />
                        <span
                          className="w-1 h-3 rounded-full bg-amber-400 wave-bar"
                          style={{ animationDelay: "0.15s" }}
                        />
                        <span
                          className="w-1 h-2 rounded-full bg-sky-400 wave-bar"
                          style={{ animationDelay: "0.3s" }}
                        />
                      </div>
                      <span>👁️ {118 + state.monthIndex * 7}K</span>
                    </div>
                    <span className="truncate">{stockTickerText}</span>
                  </div>
                </div>
              </div>

              {/* X FEED (LIVE AI SOCIAL PULSE) */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 p-2.5 flex-1 flex flex-col gap-2 min-h-0 overflow-hidden shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-sm font-black text-white leading-none">
                      𝕏
                    </span>
                    <span className="text-xs font-black text-white truncate">
                      Frontier Wire
                    </span>
                    <span className="text-[10px] text-sky-400 font-bold">
                      ✓
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      @DailyPromptAI
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    {formatMonthLabel(state.monthIndex)} • Live
                  </span>
                </div>

                <div className="space-y-1 shrink-0 overflow-y-auto max-h-36 pr-0.5">
                  <p className="text-[11.5px] font-extrabold text-white leading-snug">
                    🚨 {state.newspaper.headline}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-snug">
                    {state.newspaper.body}{" "}
                    <span className="text-sky-400 font-semibold">
                      #GreatAIRace #AGI2035
                    </span>
                  </p>
                </div>

                {/* DATA CENTER CONSTRUCTION STATUS PANEL */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 flex-1 min-h-[120px] flex flex-col gap-1.5 overflow-y-auto">
                  {(() => {
                    const myHubs = Object.entries(state.hubs).filter(
                      ([, h]) => h.owner === state.mySeat
                    );
                    const building = myHubs.filter(
                      ([, h]) => h.buildingMonthsLeft && h.buildingMonthsLeft > 0
                    );
                    const onlineCount = myHubs.length - building.length;
                    return (
                      <>
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-amber-300 border-b border-slate-800 pb-1 shrink-0">
                          <span>🏗️ Data Center Construction</span>
                          <span className="text-emerald-400">
                            {onlineCount} Online (+${(onlineCount * 0.3).toFixed(1)}B/mo)
                          </span>
                        </div>
                        {building.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-2 space-y-1">
                            <span className="text-base">⚡</span>
                            <p className="text-[11px] font-bold text-slate-200">
                              No active construction
                            </p>
                            <p className="text-[10px] text-slate-400 leading-snug">
                              Click any green <strong>+ Build</strong> hex on the
                              map to break ground (Elon 2m • China 3m • US 6m • EU
                              8m).
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {building.map(([key, hub]) => {
                              const total = hub.buildTotalMonths || 1;
                              const left = hub.buildingMonthsLeft || 0;
                              const pct = Math.max(
                                10,
                                Math.round(((total - left) / total) * 100)
                              );
                              return (
                                <div
                                  key={key}
                                  className="rounded-lg bg-slate-950/90 border border-amber-500/30 px-2 py-1.5 space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-1 text-[10.5px] font-bold">
                                    <span className="text-white truncate">
                                      🏗️ {hub.name.replace(`${myFaction.name} Data Center `, "")}
                                    </span>
                                    <span className="text-amber-300 shrink-0 tabular-nums">
                                      {left}m left • +{hub.pendingComp || 0} Cmp
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                    <div
                                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 pt-1.5 border-t border-slate-800 shrink-0 tabular-nums">
                  <span>💬 {(1.2 + state.newspaper.edition * 0.4).toFixed(1)}K</span>
                  <span>🔁 {(3.8 + state.newspaper.edition * 0.9).toFixed(1)}K</span>
                  <span>❤️ {(14.2 + state.newspaper.edition * 2.3).toFixed(1)}K</span>
                  <span className="text-sky-400">
                    {seed.groundedWithSearch ? "Live Gemini" : "Trending"}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* CENTER COLUMN (6 COLS): HEX MAP + 3 TACTILE GAME ACTIONS + SKILL TREE */}
          <main className="lg:col-span-6 flex flex-col gap-2 min-h-0 overflow-hidden">
            <HexWorldMap
              state={state}
              selectedKey={selectedKey}
              onSelectHex={setSelectedKey}
              onBuildHex={handleBuildDataCenter}
              fxEvents={fxEvents}
              advancingTurn={advancingTurn}
              activeTurnBanner={activeTurnInfo}
              focusHexKey={activeTurnInfo?.focusHex || null}
              onNextMonth={handleNextMonth}
            />

            {/* 3 ROTATING EXECUTIVE ACTION CARDS */}
            <div className="grid grid-cols-3 gap-2 shrink-0">
              {actionHand.map((d, slotIdx) => {
                const canAfford =
                  state.funds >= d.cost && !isGameOver && !state.turnActionUsed;
                return (
                  <button
                    key={`${d.id}-${slotIdx}`}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleAction(d, slotIdx)}
                    className={
                      canAfford
                        ? "text-left px-2.5 py-1.5 rounded-xl civ-panel border-b-4 border-b-amber-600 hover:bg-amber-50 active:border-b-2 active:translate-y-0.5 cursor-pointer transition flex flex-col justify-between"
                        : "text-left px-2.5 py-1.5 rounded-xl bg-stone-200/80 border border-stone-300 opacity-65 cursor-not-allowed flex flex-col justify-between"
                    }
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-black text-slate-900 truncate">
                        {d.icon} {d.title}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 rounded font-black shrink-0 ${
                          canAfford
                            ? "bg-emerald-600 text-white"
                            : "bg-stone-300 text-stone-700"
                        }`}
                      >
                        {state.turnActionUsed
                          ? "Used"
                          : canAfford
                            ? "Ready"
                            : `$${d.cost}B`}
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-amber-900 truncate">
                      {d.gainText}
                    </div>
                  </button>
                );
              })}
            </div>

            <SkillTreePanel
              state={state}
              disabled={isGameOver || state.turnActionUsed}
              onUnlockSkill={handleUnlockSkill}
            />
          </main>

          {/* RIGHT COLUMN (3 COLS): 6 RIVAL LEADERS & DIPLOMACY */}
          <aside className="lg:col-span-3 min-w-0 w-full civ-panel rounded-2xl p-2 flex flex-col gap-1.5 min-h-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-amber-700/25 pb-1 shrink-0 min-w-0">
              <span className="civ-serif text-xs font-black uppercase tracking-wider text-slate-900 truncate">
                👑 6 Leader Diplomacy
              </span>
              <span className="text-[11px] font-bold text-amber-900 shrink-0">
                {activeTurnInfo
                  ? `${FACTIONS[activeTurnInfo.factionId].first}'s Turn...`
                  : advancingTurn
                    ? "Thinking..."
                    : "Turn-Based"}
              </span>
            </div>

            <div className="flex-1 min-h-0 min-w-0 w-full grid grid-cols-1 grid-rows-6 gap-1.5">
              {FACTION_ORDER.map((id) => {
                const cfg = FACTIONS[id];
                const rt = state.factions[id];
                const isMe = id === state.mySeat;
                const isMerged = rt.mergedInto === state.mySeat;
                const isActiveTurn = activeTurnInfo?.factionId === id;

                return (
                  <div
                    key={id}
                    className={`w-full min-w-0 overflow-hidden rounded-xl border px-2 py-1.5 flex items-center gap-2 min-h-0 transition-all duration-200 ${
                      isActiveTurn
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-400 shadow-md scale-[1.01]"
                        : isMe
                          ? "bg-amber-100/80 border-amber-500"
                          : isMerged
                            ? "bg-emerald-100/80 border-emerald-400"
                            : "bg-white/80 border-amber-700/25"
                    }`}
                  >
                    <Civ5Medallion
                      faction={cfg}
                      sizeClass="w-9 h-9"
                      speaking={isActiveTurn}
                    />
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <div className="flex items-center justify-between gap-1 min-w-0">
                        <span className="text-[11.5px] font-extrabold text-slate-900 truncate min-w-0">
                          {cfg.first} • {cfg.name}
                        </span>
                        {isActiveTurn ? (
                          <span className="text-[10px] px-1.5 rounded bg-amber-500 text-slate-950 font-black animate-pulse shrink-0">
                            ⚡ TURN
                          </span>
                        ) : isMe ? (
                          <span className="text-[10px] px-1.5 rounded bg-amber-600 text-white font-bold shrink-0">
                            YOU
                          </span>
                        ) : isMerged ? (
                          <span className="text-[10px] px-1.5 rounded bg-emerald-600 text-white font-bold shrink-0">
                            MERGED
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isGameOver}
                            onClick={() =>
                              openVideoCall(
                                id,
                                `Pitch Company Merger to ${cfg.leader} (${cfg.name})`
                              )
                            }
                            className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 border border-amber-500 font-bold text-amber-950 cursor-pointer hover:bg-amber-100 disabled:opacity-45 shrink-0 whitespace-nowrap"
                          >
                            Call / Merge
                          </button>
                        )}
                      </div>
                      <div className="mt-0.5 max-h-14 overflow-y-auto pr-1 space-y-0.5 text-[10.5px] leading-snug">
                        {(rt.thoughtHistory.length > 0
                          ? rt.thoughtHistory
                          : [rt.latestThought]
                        ).map((thought, idx, arr) => {
                          const isLatest = idx === arr.length - 1;
                          return (
                            <p
                              key={`${id}-t-${idx}`}
                              className={
                                isLatest
                                  ? "text-slate-800 font-semibold"
                                  : "text-slate-500 border-b border-amber-700/10 pb-0.5"
                              }
                            >
                              <span className="text-[9px] font-mono text-amber-700/80 mr-1">
                                #{idx + 1}
                              </span>
                              &ldquo;{thought}&rdquo;
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {/* LIVE WEBCAM + VOICE VIDEO CALL MODAL */}
      <VideoCallModal
        open={callModalOpen}
        mySeat={state.mySeat}
        partnerId={callPartner}
        title={callTitle}
        trust={state.trust}
        board={state.board}
        onClose={() => setCallModalOpen(false)}
        onVerdictApplied={handleVerdictApplied}
        onSpeakReply={(txt) =>
          speakLine(
            txt,
            true,
            callPartner ? LEADER_TTS_VOICE[callPartner] || "Puck" : "Charon"
          )
        }
        onGestureDetected={({ boardDelta, trustDelta, label }) => {
          setState((prev) => ({
            ...prev,
            board: Math.max(0, Math.min(100, prev.board + boardDelta)),
            trust: Math.max(0, Math.min(100, prev.trust + trustDelta)),
            tvHeadline: `${myFaction.leader} on live webcam: ${label}!`,
          }));
        }}
      />

      {/* END-GAME SCORECARD MODAL */}
      <EndGameModal
        state={state}
        onPlayAgain={() => onRestart(state.mySeat)}
        onSwitchLeader={onReturnToLobby}
      />
    </div>
  );
}
