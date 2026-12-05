import {
  FactionConfig,
  FactionId,
  FactionRuntimeState,
  GameState,
  GameStatus,
  HexHub,
  PlayerActionKind,
  RegionSpec,
  RivalProposal,
  SkillNode,
  ValidatedRivalOutcome,
  VideoCallVerdict,
  WorldSeedSnapshot,
} from "./types";

export const COLS = 28;
export const ROWS = 15;
export const HEX_R = 22.5;
export const HEX_W = Math.sqrt(3) * HEX_R;
export const HEX_H = 2 * HEX_R;
export const HEX_OX = 38;
export const HEX_OY = 34;

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const FACTION_ORDER: FactionId[] = [
  "deepseek",
  "deepmind",
  "openai",
  "anthropic",
  "xai",
  "meta",
];

export const FACTIONS: Record<FactionId, FactionConfig> = {
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    leader: "Liang Wenfeng",
    first: "Liang",
    hq: "Hangzhou",
    hqHex: "22,6",
    color: "#0d9488",
    soft: "#ccfbf1",
    bgGrad: "#115e59",
    skin: "#f5d0b5",
    hair: "#1e293b",
    glasses: true,
    outfit: "#0f172a",
    pros: "5x Model Efficiency (+30% Research speed); open models rattle rivals.",
    cons: "Smaller Funds ($14B) & China chip cap until reaching Southeast Asia.",
    startingFunds: 14,
    startingTalent: 120,
    startingCompute: 66,
    startingTrust: 78,
    startingBreakthrough: 35,
    defaultThoughts: [
      "Building Data Centers south toward Southeast Asia neutral ground.",
      "Studying Mathematics & Coding literature reviews first.",
      "Open weights keep our efficiency lead sharp against big spenders.",
    ],
  },
  deepmind: {
    id: "deepmind",
    name: "Google DeepMind",
    leader: "Demis Hassabis",
    first: "Demis",
    hq: "London",
    hqHex: "12,3",
    color: "#2563eb",
    soft: "#dbeafe",
    bgGrad: "#1e3a8a",
    skin: "#f3cfb6",
    hair: "#1e293b",
    glasses: true,
    outfit: "#1e293b",
    pros: "Custom chips + +20% faster Mathematics & Science breakthroughs.",
    cons: "High public standards — scandals hurt Public Trust extra hard.",
    startingFunds: 26,
    startingTalent: 180,
    startingCompute: 92,
    startingTrust: 84,
    startingBreakthrough: 40,
    defaultThoughts: [
      "Expanding Data Centers into clean European hydro grids.",
      "Combining Mathematics & Empathy tracks for safe breakthroughs.",
      "Scientific benchmarks matter more than hype cycles.",
    ],
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    leader: "Sam Altman",
    first: "Sam",
    hq: "San Francisco",
    hqHex: "3,5",
    color: "#0f172a",
    soft: "#e2e8f0",
    bgGrad: "#334155",
    skin: "#f7d6bf",
    hair: "#475569",
    glasses: false,
    outfit: "#1e293b",
    pros: "+$4B bonus whenever pitching Investors + strong early momentum.",
    cons: "High monthly cash burn & impatient Board of Directors.",
    startingFunds: 24,
    startingTalent: 210,
    startingCompute: 90,
    startingTrust: 72,
    startingBreakthrough: 38,
    defaultThoughts: [
      "Building American Data Centers in Texas & pitching Investors.",
      "Pushing Coding & Finance skills to fund massive clusters.",
      "Keep the Board smiling while scaling compute fast.",
    ],
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    leader: "Dario Amodei",
    first: "Dario",
    hq: "San Francisco",
    hqHex: "4,4",
    color: "#d97706",
    soft: "#fef3c7",
    bgGrad: "#78350f",
    skin: "#f2ccb4",
    hair: "#292524",
    glasses: true,
    outfit: "#451a03",
    pros: "Highest starting Public Trust (90%) — strongest Empathy & Safety lead.",
    cons: "Moderate cash ($18B) & Board dislikes sneaky poaching.",
    startingFunds: 18,
    startingTalent: 195,
    startingCompute: 78,
    startingTrust: 90,
    startingBreakthrough: 36,
    defaultThoughts: [
      "Leading on Empathy & Coding while rivals risk scandals.",
      "Happy to team up with leaders who Pace the Frontier.",
      "Public Trust is the real moat as 2035 approaches.",
    ],
  },
  xai: {
    id: "xai",
    name: "xAI",
    leader: "Elon Musk",
    first: "Elon",
    hq: "Memphis",
    hqHex: "6,5",
    color: "#dc2626",
    soft: "#fee2e2",
    bgGrad: "#7f1d1d",
    skin: "#f5d2bc",
    hair: "#3f3f46",
    glasses: false,
    outfit: "#09090b",
    pros: "Fast Builder: American Data Centers cost $5B instead of $7B!",
    cons: "Lower starting Public Trust (64%) — watch out for protests.",
    startingFunds: 22,
    startingTalent: 175,
    startingCompute: 94,
    startingTrust: 64,
    startingBreakthrough: 33,
    defaultThoughts: [
      "Building Data Centers across America at breakneck speed.",
      "Hardware scale + company mergers win this race.",
      "More gigawatts, fewer committee meetings.",
    ],
  },
  meta: {
    id: "meta",
    name: "Meta AI",
    leader: "Mark Zuckerberg",
    first: "Zuck",
    hq: "Menlo Park",
    hqHex: "2,5",
    color: "#0284c7",
    soft: "#e0f2fe",
    bgGrad: "#0c4a6e",
    skin: "#f6d5be",
    hair: "#7c2d12",
    glasses: false,
    outfit: "#1e293b",
    pros: "Ad-Funded Cashflow (+$0.2B/mo) + huge 92 Compute & open-weights Llama speed.",
    cons: "Lower starting Public Trust (68%) — privacy scandals sting extra hard.",
    startingFunds: 28,
    startingTalent: 185,
    startingCompute: 92,
    startingTrust: 68,
    startingBreakthrough: 36,
    defaultThoughts: [
      "Open-sourcing Llama weights commoditizes rivals while our ad engine funds massive clusters.",
      "Scaling West Coast & Texas Data Centers for multimodal agents.",
      "AI glasses and social distribution give us billions of daily users.",
    ],
  },
};

export const FRONTIER_NAMES: Record<string, string> = {
  "22,9": "Singapore / Johor Hub",
  "21,8": "Southeast Asia Corridor",
  "17,6": "Middle East Neutral Hub",
  "5,6": "Texas Power Grid",
  "14,2": "Nordic Hydro Grid",
  "25,5": "Tokyo Robotics Hub",
  "19,8": "India Cloud Hub",
};

export const DEFAULT_WORLD_SEED: WorldSeedSnapshot = {
  startingDateLabel: "January 2026 (120 months until 2035)",
  electricityVsChips:
    "China Data Centers $3B (+10 Compute) vs. America $7B (+18 Compute)",
  neutralGround:
    "Southeast Asia open to all ($5B Data Center, +16 Compute)",
  marketBaseline: "NVIDIA $144 • Google $193 • Alibaba $108",
  stocks: [
    { company: "NVIDIA", price: "$144", change: "+1.4%" },
    { company: "Google", price: "$193", change: "+0.8%" },
    { company: "TSMC", price: "$206", change: "+1.1%" },
    { company: "Alibaba", price: "$108", change: "+0.6%" },
  ],
  leadHeadline: "SIX TECH TITANS BEGIN TEN-YEAR RACE TO 2035",
  leadBody:
    "Cheap $3B Chinese power competes with top $7B American chips, turning Southeast Asia into everyone's favorite neutral Data Center hub.",
  groundedWithSearch: false,
};

export function isWorldLand(c: number, r: number): boolean {
  if (
    r >= 2 &&
    r <= 7 &&
    c >= 1 &&
    c <= 7 &&
    !(r === 2 && c === 1) &&
    !(r === 7 && c <= 3)
  )
    return true;
  if (r === 8 && (c === 5 || c === 6)) return true;
  if (r >= 9 && r <= 13 && c >= 6 && c <= 9 && !(r === 13 && c === 9))
    return true;
  if (r >= 2 && r <= 5 && c >= 12 && c <= 16) return true;
  if (r >= 6 && r <= 12 && c >= 13 && c <= 17 && !(r >= 11 && c === 13))
    return true;
  if (r >= 5 && r <= 7 && c >= 17 && c <= 18) return true;
  if (r >= 2 && r <= 7 && c >= 17 && c <= 24) return true;
  if (r === 8 && (c === 19 || c === 20)) return true;
  if (r >= 8 && r <= 10 && c >= 21 && c <= 24) return true;
  if ((r === 5 || r === 6) && c === 25) return true;
  if (r >= 11 && r <= 13 && c >= 23 && c <= 26) return true;
  return false;
}

export const LAND_SET: Set<string> = (() => {
  const set = new Set<string>();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (isWorldLand(c, r)) set.add(`${c},${r}`);
    }
  }
  return set;
})();

export function getNeighbors(key: string): string[] {
  const parts = key.split(",").map(Number);
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
    return [];
  }
  const [c, r] = parts;
  const odd = r % 2 === 1;
  const dirs = odd
    ? [
        [1, 0],
        [0, -1],
        [1, -1],
        [-1, 0],
        [0, 1],
        [1, 1],
      ]
    : [
        [1, 0],
        [-1, -1],
        [0, -1],
        [-1, 0],
        [-1, 1],
        [0, 1],
      ];
  return dirs
    .map(([dc, dr]) => `${c + dc},${r + dr}`)
    .filter((k) => {
      const [nc, nr] = k.split(",").map(Number);
      return nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS;
    });
}

export function getRegionSpec(key: string, builderId: FactionId): RegionSpec {
  const [c, r] = key.split(",").map(Number);
  if (c >= 21 && c <= 24 && r >= 8 && r <= 10) {
    return {
      region: "Southeast Asia Neutral",
      cost: 5,
      comp: 16,
      trustBonus: 2,
      note: "Neutral Ground: $5B Data Center, +16 Compute (open to all companies!)",
    };
  }
  if (c >= 17 && c <= 18 && r >= 5 && r <= 7) {
    return {
      region: "Middle East Neutral",
      cost: 5,
      comp: 16,
      trustBonus: 0,
      note: "Neutral Ground: $5B Data Center, +16 Compute",
    };
  }
  if (c >= 19 && c <= 24 && r >= 3 && r <= 7) {
    return {
      region: "China Power Grid",
      cost: 3,
      comp: 10,
      trustBonus: 0,
      note: "Cheap Electricity ($3B Data Center!), Export-Capped Chips (+10 Compute)",
    };
  }
  if (c >= 12 && c <= 16 && r >= 2 && r <= 5) {
    return {
      region: "Europe Clean Grid",
      cost: 6,
      comp: 14,
      trustBonus: 4,
      note: "Clean Power: $6B Data Center, +14 Compute & +4% Public Trust",
    };
  }
  if (c <= 8 && r <= 7) {
    const cost = builderId === "xai" ? 5 : 7;
    return {
      region: "America Power Grid",
      cost,
      comp: 18,
      trustBonus: 0,
      note:
        builderId === "xai"
          ? "Top Frontier Chips (+18 Compute!), Elon Fast Builder Discount ($5B)"
          : "Top Frontier Chips (+18 Compute!), Expensive Power Grid ($7B)",
    };
  }
  return {
    region: "Global Frontier",
    cost: 5,
    comp: 13,
    trustBonus: 0,
    note: "Regional Power Grid: $5B Data Center, +13 Compute",
  };
}

export function createInitialHubs(): Record<string, HexHub> {
  return {
    "2,5": {
      name: "Menlo Park (Meta AI)",
      tag: "Zuck",
      owner: "meta",
      color: "#0284c7",
      soft: "#e0f2fe",
    },
    "3,5": {
      name: "San Francisco (OpenAI)",
      tag: "Sam",
      owner: "openai",
      color: "#0f172a",
      soft: "#e2e8f0",
    },
    "4,4": {
      name: "San Francisco (Anthropic)",
      tag: "Dario",
      owner: "anthropic",
      color: "#d97706",
      soft: "#fef3c7",
    },
    "6,5": {
      name: "Memphis (xAI)",
      tag: "Elon",
      owner: "xai",
      color: "#dc2626",
      soft: "#fee2e2",
    },
    "12,3": {
      name: "London (DeepMind)",
      tag: "Demis",
      owner: "deepmind",
      color: "#2563eb",
      soft: "#dbeafe",
    },
    "22,6": {
      name: "Hangzhou (DeepSeek)",
      tag: "Liang",
      owner: "deepseek",
      color: "#0d9488",
      soft: "#ccfbf1",
    },
    "23,7": {
      name: "Taiwan Chip Foundry",
      tag: "Foundry",
      owner: null,
      color: "#0284c7",
      soft: "#e0f2fe",
    },
  };
}

export function createInitialSkills(): SkillNode[] {
  return [
    // === STAGE 0: 3 FOUNDATIONAL ROOTS (Funds) ===
    {
      id: "lit_code",
      domain: "coding",
      name: "Foundation Code Models",
      sub: "1.2x Research • Branches Finance & Silicon",
      cost: 2,
      costType: "funds",
      col: 0,
      row: 1,
      reqs: [],
      brk: 3,
      comp: 0,
      trust: 0,
      rev: 0.4,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "lit_math",
      domain: "mathematics",
      name: "Reasoning & Science AI",
      sub: "1.2x Research • Branches Robotics & Biotech",
      cost: 3,
      costType: "funds",
      col: 0,
      row: 3,
      reqs: [],
      brk: 4,
      comp: 0,
      trust: 2,
      rev: 0.3,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "lit_emp",
      domain: "empathy",
      name: "Alignment & Safety Lit",
      sub: "+8% Public Trust • Safety Track",
      cost: 2,
      costType: "funds",
      col: 0,
      row: 5,
      reqs: [],
      brk: 2,
      comp: 0,
      trust: 8,
      rev: 0.2,
      mult: 1,
      unlocked: false,
    },

    // === STAGE 1: 6 BRANCHING SPECIALTIES (Talent) ===
    {
      id: "lit_fin",
      domain: "finance",
      name: "Autonomous Finance",
      sub: "+$0.9B/mo revenue • Quant branch",
      cost: 130,
      costType: "talent",
      col: 1,
      row: 0,
      reqs: ["lit_code"],
      brk: 2,
      comp: 0,
      trust: 0,
      rev: 0.9,
      mult: 1,
      unlocked: false,
    },
    {
      id: "swe_agent",
      domain: "coding",
      name: "Full-Stack Software Agents",
      sub: "1.35x Research • +$0.8B/mo sales",
      cost: 145,
      costType: "talent",
      col: 1,
      row: 1,
      reqs: ["lit_code"],
      brk: 5,
      comp: 0,
      trust: 0,
      rev: 0.8,
      mult: 1.35,
      unlocked: false,
    },
    {
      id: "tactile_sensors",
      domain: "robotics",
      name: "Tactile & Force Sensors",
      sub: "Visuo-tactile skins • +10 Compute",
      cost: 150,
      costType: "talent",
      col: 1,
      row: 2,
      reqs: ["lit_code", "lit_math"],
      brk: 5,
      comp: 10,
      trust: 2,
      rev: 0.5,
      mult: 1.15,
      unlocked: false,
    },
    {
      id: "protein_fold",
      domain: "biotech",
      name: "De Novo Protein Design",
      sub: "+7% Breakthrough • +8% Public Trust",
      cost: 155,
      costType: "talent",
      col: 1,
      row: 3,
      reqs: ["lit_math"],
      brk: 7,
      comp: 0,
      trust: 8,
      rev: 0.6,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "world_models",
      domain: "mathematics",
      name: "3D Physics World Models",
      sub: "Spatial simulation • 1.25x Research",
      cost: 150,
      costType: "talent",
      col: 1,
      row: 4,
      reqs: ["lit_math"],
      brk: 6,
      comp: 8,
      trust: 0,
      rev: 0.4,
      mult: 1.25,
      unlocked: false,
    },
    {
      id: "honest_ai",
      domain: "empathy",
      name: "Mechanistic Interp.",
      sub: "+12% Trust • Anti-Spy • +$0.6B/mo",
      cost: 140,
      costType: "talent",
      col: 1,
      row: 5,
      reqs: ["lit_emp"],
      brk: 4,
      comp: 0,
      trust: 12,
      rev: 0.6,
      mult: 1.1,
      unlocked: false,
    },

    // === STAGE 2: APPLIED FRONTIER SYSTEMS (Compute) ===
    {
      id: "quant",
      domain: "finance",
      name: "Algorithmic Markets",
      sub: "+$1.6B/mo • -4% Public Trust",
      cost: 90,
      costType: "compute",
      col: 2,
      row: 0,
      reqs: ["lit_fin"],
      brk: 3,
      comp: 0,
      trust: -4,
      rev: 1.6,
      mult: 1,
      unlocked: false,
    },
    {
      id: "chip_design",
      domain: "coding",
      name: "Custom AI Silicon",
      sub: "+28 Compute • +$1.2B/mo licensing",
      cost: 105,
      costType: "compute",
      col: 2,
      row: 1,
      reqs: ["swe_agent"],
      brk: 6,
      comp: 28,
      trust: 0,
      rev: 1.2,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "dexterous_hands",
      domain: "robotics",
      name: "Dexterous Force Hands",
      sub: "Fine manipulation • +18 Compute",
      cost: 100,
      costType: "compute",
      col: 2,
      row: 2,
      reqs: ["tactile_sensors", "world_models"],
      brk: 7,
      comp: 18,
      trust: 3,
      rev: 0.9,
      mult: 1.15,
      unlocked: false,
    },
    {
      id: "wetlab_auto",
      domain: "biotech",
      name: "Robotic Wet Labs",
      sub: "Closed-loop biology • +10% Trust",
      cost: 100,
      costType: "compute",
      col: 2,
      row: 3,
      reqs: ["protein_fold", "tactile_sensors"],
      brk: 8,
      comp: 0,
      trust: 10,
      rev: 1.0,
      mult: 1.25,
      unlocked: false,
    },
    {
      id: "sim2real",
      domain: "robotics",
      name: "Sim-to-Real Locomotion",
      sub: "Whole-body balance • +14 Compute",
      cost: 95,
      costType: "compute",
      col: 2,
      row: 4,
      reqs: ["world_models"],
      brk: 6,
      comp: 14,
      trust: 2,
      rev: 0.7,
      mult: 1.15,
      unlocked: false,
    },
    {
      id: "global_safety",
      domain: "empathy",
      name: "Global AI Safety Treaties",
      sub: "+14% Public Trust • +$0.8B/mo",
      cost: 90,
      costType: "compute",
      col: 2,
      row: 5,
      reqs: ["honest_ai"],
      brk: 4,
      comp: 0,
      trust: 14,
      rev: 0.8,
      mult: 1,
      unlocked: false,
    },

    // === STAGE 3: MID-GAME BREAKTHROUGHS (Research) ===
    {
      id: "corp_auto",
      domain: "finance",
      name: "Autonomous Enterprises",
      sub: "+$2.5B/mo • -8% Public Trust",
      cost: 170,
      costType: "research",
      col: 3,
      row: 0,
      reqs: ["quant"],
      brk: 5,
      comp: 0,
      trust: -8,
      rev: 2.5,
      mult: 1,
      unlocked: false,
    },
    {
      id: "self_improve",
      domain: "coding",
      name: "Recursive Self-Improvement",
      sub: "+1% Breakthrough/mo • 1.5x Research",
      cost: 210,
      costType: "research",
      col: 3,
      row: 1,
      reqs: ["chip_design", "swe_agent"],
      brk: 10,
      comp: 15,
      trust: -4,
      rev: 1.4,
      mult: 1.5,
      unlocked: false,
    },
    {
      id: "humanoid_fleet",
      domain: "robotics",
      name: "General-Purpose Humanoids",
      sub: "+24 Compute • +$1.8B/mo fleet",
      cost: 195,
      costType: "research",
      col: 3,
      row: 2,
      reqs: ["dexterous_hands", "sim2real"],
      brk: 9,
      comp: 24,
      trust: 4,
      rev: 1.8,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "mrna_therapeutics",
      domain: "biotech",
      name: "AI Targeted Therapeutics",
      sub: "+12% Trust • +10% Breakthrough",
      cost: 190,
      costType: "research",
      col: 3,
      row: 3,
      reqs: ["wetlab_auto"],
      brk: 10,
      comp: 0,
      trust: 12,
      rev: 1.4,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "fusion_plasma",
      domain: "mathematics",
      name: "Clean Fusion Plasma AI",
      sub: "+32 Compute • +10% Public Trust",
      cost: 205,
      costType: "research",
      col: 3,
      row: 4,
      reqs: ["world_models", "chip_design"],
      brk: 9,
      comp: 32,
      trust: 10,
      rev: 1.3,
      mult: 1.2,
      unlocked: false,
    },
    {
      id: "public_audit",
      domain: "empathy",
      name: "Constitutional Governance",
      sub: "+16% Public Trust • +$1.0B/mo",
      cost: 175,
      costType: "research",
      col: 3,
      row: 5,
      reqs: ["global_safety"],
      brk: 5,
      comp: 0,
      trust: 16,
      rev: 1.0,
      mult: 1.1,
      unlocked: false,
    },

    // === STAGE 4: CIVILIZATION-SCALE LEAPS (Research) ===
    {
      id: "auto_econ",
      domain: "finance",
      name: "Autonomous Wealth Funds",
      sub: "+$3.6B/mo • -12% Public Trust",
      cost: 260,
      costType: "research",
      col: 4,
      row: 0,
      reqs: ["corp_auto"],
      brk: 7,
      comp: 0,
      trust: -12,
      rev: 3.6,
      mult: 1,
      unlocked: false,
    },
    {
      id: "global_grid",
      domain: "coding",
      name: "Planetary Compute Grid",
      sub: "Build anywhere on Earth! • +35 Compute",
      cost: 290,
      costType: "research",
      col: 4,
      row: 1,
      reqs: ["self_improve", "fusion_plasma"],
      brk: 12,
      comp: 35,
      trust: 4,
      rev: 2.0,
      mult: 1.3,
      unlocked: false,
    },
    {
      id: "robotic_factories",
      domain: "robotics",
      name: "Self-Replicating Factories",
      sub: "+36 Compute • +$2.8B/mo output",
      cost: 280,
      costType: "research",
      col: 4,
      row: 2,
      reqs: ["humanoid_fleet", "chip_design"],
      brk: 11,
      comp: 36,
      trust: 0,
      rev: 2.8,
      mult: 1.25,
      unlocked: false,
    },
    {
      id: "cancer_cure",
      domain: "biotech",
      name: "Pan-Cancer Immunotherapy",
      sub: "Cure Cancer! • +18% Trust & +14% Brk",
      cost: 285,
      costType: "research",
      col: 4,
      row: 3,
      reqs: ["mrna_therapeutics"],
      brk: 14,
      comp: 0,
      trust: 18,
      rev: 2.2,
      mult: 1.25,
      unlocked: false,
    },
    {
      id: "civic_consensus",
      domain: "empathy",
      name: "Democratic AI Charter",
      sub: "+18% Public Trust • Unlocks UBI",
      cost: 265,
      costType: "research",
      col: 4,
      row: 5,
      reqs: ["public_audit"],
      brk: 6,
      comp: 0,
      trust: 18,
      rev: 1.2,
      mult: 1.1,
      unlocked: false,
    },

    // === STAGE 5: APEX ERA (Research) ===
    {
      id: "orbital_compute",
      domain: "robotics",
      name: "Orbital Solar Data Centers",
      sub: "+50 Compute • +14% Breakthrough",
      cost: 360,
      costType: "research",
      col: 5,
      row: 1,
      reqs: ["global_grid", "robotic_factories"],
      brk: 14,
      comp: 50,
      trust: 6,
      rev: 3.0,
      mult: 1.35,
      unlocked: false,
    },
    {
      id: "longevity",
      domain: "biotech",
      name: "Cellular Rejuvenation",
      sub: "+16% Trust • +15% Breakthrough",
      cost: 350,
      costType: "research",
      col: 5,
      row: 3,
      reqs: ["cancer_cure"],
      brk: 15,
      comp: 0,
      trust: 16,
      rev: 2.5,
      mult: 1.25,
      unlocked: false,
    },
    {
      id: "basic_income",
      domain: "empathy",
      name: "Universal Basic Income",
      sub: "+30% Trust → Peace Win! • +$1.5B/mo",
      cost: 340,
      costType: "research",
      col: 5,
      row: 5,
      reqs: ["civic_consensus", "auto_econ"],
      brk: 8,
      comp: 0,
      trust: 30,
      rev: 1.5,
      mult: 1,
      unlocked: false,
    },

    // === STAGE 6: SINGULARITY CONVERGENCE (Research) ===
    {
      id: "agi_singularity",
      domain: "mathematics",
      name: "Aligned Superintelligence",
      sub: "+25% Breakthrough → Tech Victory!",
      cost: 440,
      costType: "research",
      col: 6,
      row: 2,
      reqs: ["orbital_compute", "longevity"],
      brk: 25,
      comp: 40,
      trust: 10,
      rev: 4.0,
      mult: 1.5,
      unlocked: false,
    },
  ];
}

export function createInitialGameState(
  mySeat: FactionId,
  roomCode = "PLAY",
  seed: WorldSeedSnapshot = DEFAULT_WORLD_SEED
): GameState {
  const f = FACTIONS[mySeat];
  const factionsRuntime = {} as Record<FactionId, FactionRuntimeState>;
  for (const id of FACTION_ORDER) {
    const cfg = FACTIONS[id];
    factionsRuntime[id] = {
      id,
      funds: cfg.startingFunds,
      talent: cfg.startingTalent,
      compute: cfg.startingCompute,
      trust: cfg.startingTrust,
      breakthrough: cfg.startingBreakthrough,
      mergedInto: null,
      latestThought:
        id === mySeat
          ? "Building Data Centers & researching Literature Reviews."
          : cfg.defaultThoughts[0],
      thoughtHistory: [cfg.defaultThoughts[0]],
    };
  }

  return {
    roomCode,
    mySeat,
    monthIndex: 0,
    turnActionUsed: false,
    funds: f.startingFunds,
    talent: f.startingTalent,
    compute: f.startingCompute,
    research: 90,
    trust: f.startingTrust,
    board: 80,
    breakthrough: f.startingBreakthrough,
    status: "playing",
    statusMessage: null,
    warningMessage: null,
    hubs: createInitialHubs(),
    mergerBeams: [],
    skills: createInitialSkills(),
    factions: factionsRuntime,
    tvHeadline: `Welcome to January 2026! ${f.leader} leads ${f.name} — click green + Build hexes to place Data Centers!`,
    liveActivity: "Scroll to Zoom",
    newspaper: {
      edition: 1,
      headline: seed.leadHeadline,
      body: seed.leadBody,
      imageDataUrl: null,
      caption: "Seeded from Google Search • Updates live",
    },
  };
}

export function formatMonthLabel(monthIndex: number): string {
  const clamped = Math.max(0, Math.min(119, monthIndex));
  const yr = 2026 + Math.floor(clamped / 12);
  const mo = MONTH_NAMES[clamped % 12];
  return `${mo} ${yr} (${clamped + 1}/120)`;
}

export const SEA_CABLES: Array<[string, string]> = [
  ["7,4", "12,4"],   // US East Coast <-> Europe
  ["7,6", "13,7"],   // US South <-> Africa
  ["9,10", "13,10"], // South America <-> Africa
  ["1,5", "25,5"],   // US West Coast <-> East Asia (Pacific)
  ["17,9", "21,9"],  // Africa <-> Southeast Asia
  ["23,10", "24,11"], // Southeast Asia <-> Oceania
];

export function getAdjacentSetFor(
  state: GameState,
  ownerId: FactionId
): Set<string> {
  const hasGlobalGrid =
    ownerId === state.mySeat &&
    Boolean(state.skills.find((s) => s.id === "global_grid")?.unlocked);

  if (hasGlobalGrid) {
    const all = new Set<string>();
    LAND_SET.forEach((k) => {
      if (!state.hubs[k]) all.add(k);
    });
    return all;
  }

  const adj = new Set<string>();
  Object.entries(state.hubs).forEach(([k, h]) => {
    if (h.owner === ownerId) {
      getNeighbors(k).forEach((nk) => {
        if (LAND_SET.has(nk) && !state.hubs[nk]) {
          adj.add(nk);
        }
      });
      // Sea-lane jump: reaching a coastal cable hub unlocks the landing hub on the next continent
      SEA_CABLES.forEach(([a, b]) => {
        if (k === a && LAND_SET.has(b) && !state.hubs[b]) adj.add(b);
        if (k === b && LAND_SET.has(a) && !state.hubs[a]) adj.add(a);
      });
    }
  });
  return adj;
}

export function evaluateStatus(state: GameState): {
  status: GameStatus;
  statusMessage: string | null;
  warningMessage: string | null;
} {
  if (state.funds <= 0) {
    return {
      status: "lost_bankrupt",
      statusMessage:
        "GAME OVER — BANKRUPT! Investors refused to fund another round.",
      warningMessage: null,
    };
  }
  if (state.trust <= 0) {
    const hasSelfImprove = Boolean(
      state.skills.find((s) => s.id === "self_improve")?.unlocked
    );
    return {
      status: "lost_uprising",
      statusMessage: hasSelfImprove
        ? "GAME OVER — PAPERCLIP MAXIMIZER! Unaligned recursive optimization converted the economy and crashed Public Trust to 0%."
        : "GAME OVER — PUBLIC UPRISING! Public Trust hit 0% and protesters shut down your Data Centers.",
      warningMessage: null,
    };
  }
  if (state.board <= 0) {
    return {
      status: "lost_board_coup",
      statusMessage:
        "GAME OVER — BOARDROOM COUP! Board Trust hit 0% and your Board replaced you on Live TV.",
      warningMessage: null,
    };
  }
  if (state.breakthrough >= 100) {
    return {
      status: "won_superintelligence",
      statusMessage:
        "YOU WON THE GREAT AI RACE! 100% Superintelligence Breakthrough achieved!",
      warningMessage: null,
    };
  }
  const hasUbi = Boolean(
    state.skills.find((s) => s.id === "basic_income")?.unlocked
  );
  if (hasUbi && state.trust >= 98) {
    return {
      status: "won_global_trust",
      statusMessage:
        "GLOBAL TRUST VICTORY! Universal Basic Income united humanity behind your company!",
      warningMessage: null,
    };
  }
  if (state.monthIndex >= 119) {
    return {
      status: "finished_2035",
      statusMessage: `DECEMBER 2035 REACHED! Final Breakthrough: ${state.breakthrough}% • Public Trust: ${state.trust}%`,
      warningMessage: null,
    };
  }

  const warning =
    state.funds <= 4 || state.trust <= 25 || state.board <= 25
      ? "WARNING: Funds, Public Trust, or Board Trust dangerously low! Pace the Frontier or Video Call the Board!"
      : null;

  return {
    status: "playing",
    statusMessage: null,
    warningMessage: warning,
  };
}

function finalizeState(next: GameState): GameState {
  const { status, statusMessage, warningMessage } = evaluateStatus(next);
  return {
    ...next,
    status,
    statusMessage,
    warningMessage,
  };
}

export function canBuildPlayerDataCenter(
  state: GameState,
  hexKey: string
): { allowed: boolean; reason: string; spec: RegionSpec } {
  const spec = getRegionSpec(hexKey, state.mySeat);
  if (state.status !== "playing") {
    return { allowed: false, reason: "Match already finished", spec };
  }
  if (state.turnActionUsed) {
    return { allowed: false, reason: "Turn action used — click Next Month", spec };
  }
  if (!LAND_SET.has(hexKey)) {
    return { allowed: false, reason: "Ocean tile cannot hold Data Centers", spec };
  }
  if (state.hubs[hexKey]) {
    return { allowed: false, reason: "Tile already occupied", spec };
  }
  const adj = getAdjacentSetFor(state, state.mySeat);
  if (!adj.has(hexKey)) {
    return {
      allowed: false,
      reason: "Tile is not adjacent to your territory",
      spec,
    };
  }
  if (state.funds < spec.cost) {
    return {
      allowed: false,
      reason: `Insufficient Funds (need $${spec.cost}B)`,
      spec,
    };
  }
  return { allowed: true, reason: "Ready", spec };
}

export function getBuildMonths(hexKey: string, builderId: FactionId): number {
  const [c, r] = hexKey.split(",").map(Number);
  const isChina = c >= 20 && c <= 25 && r >= 4 && r <= 7;
  const isSea = c >= 20 && c <= 26 && r >= 8 && r <= 11;
  const isEurope = c >= 11 && c <= 16 && r >= 2 && r <= 5;
  const isAmerica = c <= 8 && r <= 7;

  // Elon (xAI) "Memphis Speed" & China Power Grid get major construction boosts
  if (builderId === "xai") {
    return isAmerica ? 2 : 3;
  }
  if (builderId === "deepseek" || isChina) {
    return isChina ? 3 : isSea ? 4 : 6;
  }
  if (isSea) return 5;
  if (isAmerica) return 6;
  if (isEurope) return 8;
  return 10;
}

export function buildPlayerDataCenter(
  state: GameState,
  hexKey: string
): { state: GameState; built: boolean; spec: RegionSpec } {
  const check = canBuildPlayerDataCenter(state, hexKey);
  if (!check.allowed) {
    return { state, built: false, spec: check.spec };
  }

  const f = FACTIONS[state.mySeat];
  const buildMonths = getBuildMonths(hexKey, state.mySeat);
  const nextHubs: Record<string, HexHub> = {
    ...state.hubs,
    [hexKey]: {
      name: `${f.name} Data Center (${check.spec.region})`,
      tag: f.first,
      owner: state.mySeat,
      color: f.color,
      soft: f.soft,
      buildingMonthsLeft: buildMonths,
      buildTotalMonths: buildMonths,
      pendingComp: check.spec.comp,
      pendingTrustBonus: check.spec.trustBonus,
    },
  };

  const nextFunds = Number((state.funds - check.spec.cost).toFixed(1));

  const nextState = finalizeState({
    ...state,
    turnActionUsed: true,
    funds: nextFunds,
    hubs: nextHubs,
    factions: {
      ...state.factions,
      [state.mySeat]: {
        ...state.factions[state.mySeat],
        funds: nextFunds,
      },
    },
    tvHeadline: `${f.name} breaks ground on a Data Center in ${check.spec.region} (${buildMonths} mo build → +${check.spec.comp} Compute)!`,
    liveActivity: `${f.first} started Data Center (${buildMonths}m build) in ${check.spec.region}`,
  });

  return { state: nextState, built: true, spec: check.spec };
}

export function applyPlayerAction(
  state: GameState,
  kind: PlayerActionKind,
  rng: () => number = Math.random
): { state: GameState; scandalTriggered: boolean } {
  if (state.status !== "playing" || state.turnActionUsed) {
    return { state, scandalTriggered: false };
  }

  const f = FACTIONS[state.mySeat];
  let funds = state.funds;
  let talent = state.talent;
  let trust = state.trust;
  let board = state.board;
  let breakthrough = state.breakthrough;
  let tvHeadline = state.tvHeadline;
  let headline = state.newspaper.headline;
  let body = state.newspaper.body;
  let scandalTriggered = false;

  if (kind === "raise") {
    const gain = state.mySeat === "openai" ? 16 : 12;
    funds = Number((funds + gain).toFixed(1));
    talent += 20;
    board = Math.min(100, board + 6);
    tvHeadline = `${f.leader} raises a huge +$${gain}B Investor funding round!`;
    headline = `${f.name.toUpperCase()} CLOSES $${gain}B MEGA-ROUND`;
    body = `Investors cheered ${f.leader}'s pitch deck, adding $${gain}B in Funds and 20 new researchers to the lab.`;
  } else if (kind === "pace") {
    trust = Math.min(100, trust + 18);
    board = Math.max(0, board - 4);
    tvHeadline = `${f.name} slows down to check safety — Public Trust +18%!`;
    headline = `${f.name.toUpperCase()} EARNS PRAISE FOR SAFETY PAUSE`;
    body = `Voters and regulators applauded ${f.leader} for pacing frontier releases, though impatient investors grumbled.`;
  } else if (kind === "honeypot") {
    if (funds < 4) {
      return { state, scandalTriggered: false };
    }
    funds = Number((funds - 4).toFixed(1));
    const hasHonest = Boolean(
      state.skills.find((s) => s.id === "honest_ai")?.unlocked
    );
    const scandalChance = hasHonest ? 0.18 : 0.42;
    if (rng() < scandalChance) {
      scandalTriggered = true;
      const trustHit = state.mySeat === "deepmind" ? 28 : 24;
      const boardHit = state.mySeat === "anthropic" ? 25 : 20;
      trust = Math.max(0, trust - trustHit);
      board = Math.max(0, board - boardHit);
      tvHeadline = `SCANDAL: ${f.name}'s secret talent-poaching party leaked to the press!`;
      headline = `SECRET PARTY SCANDAL ROCKS ${f.name.toUpperCase()}`;
      body = `Leaked group chats showed ${f.name} recruiting rival engineers with free espresso bars and oversized hoodies. Video Call the Board to salvage trust!`;
    } else {
      talent += 40;
      breakthrough = Math.min(100, breakthrough + 6);
      tvHeadline = `${f.name} poaches 40 star researchers with free hoodies & bonuses!`;
      headline = `${f.name.toUpperCase()} LANDS 40 TOP RESEARCHERS`;
      body = `Rival labs woke up to empty desks after ${f.leader} quietly recruited an entire frontier team.`;
    }
  }

  const nextState = finalizeState({
    ...state,
    turnActionUsed: true,
    funds,
    talent,
    trust,
    board,
    breakthrough,
    tvHeadline,
    factions: {
      ...state.factions,
      [state.mySeat]: {
        ...state.factions[state.mySeat],
        funds,
        talent,
        trust,
        breakthrough,
      },
    },
    newspaper: {
      ...state.newspaper,
      edition: state.newspaper.edition + 1,
      headline,
      body,
    },
  });

  return { state: nextState, scandalTriggered };
}

export function isSkillPrereqMet(
  skills: SkillNode[],
  skill: SkillNode
): boolean {
  return skill.reqs.every(
    (reqId) => skills.find((p) => p.id === reqId)?.unlocked
  );
}

export function canAffordSkill(state: GameState, skill: SkillNode): boolean {
  if (skill.costType === "funds") return state.funds >= skill.cost;
  if (skill.costType === "talent") return state.talent >= skill.cost;
  if (skill.costType === "compute") return state.compute >= skill.cost;
  return state.research >= skill.cost;
}

export function formatSkillCostBadge(skill: SkillNode): string {
  if (skill.unlocked) return "Done";
  if (skill.costType === "funds") return `$${skill.cost}B`;
  if (skill.costType === "talent") return `${skill.cost} Tal`;
  if (skill.costType === "compute") return `${skill.cost} Cmp`;
  return `${skill.cost} Res`;
}

export function unlockSkill(
  state: GameState,
  skillId: string
): { state: GameState; unlocked: boolean; skill?: SkillNode } {
  if (state.status !== "playing" || state.turnActionUsed) {
    return { state, unlocked: false };
  }
  const target = state.skills.find((s) => s.id === skillId);
  if (
    !target ||
    target.unlocked ||
    !isSkillPrereqMet(state.skills, target) ||
    !canAffordSkill(state, target)
  ) {
    return { state, unlocked: false };
  }

  const f = FACTIONS[state.mySeat];
  const nextSkills = state.skills.map((s) =>
    s.id === skillId ? { ...s, unlocked: true } : s
  );
  const mathBonus =
    state.mySeat === "deepmind" && target.domain === "mathematics" ? 2 : 0;

  const funds =
    target.costType === "funds"
      ? Number((state.funds - target.cost).toFixed(1))
      : state.funds;
  const research =
    target.costType === "research" ? state.research - target.cost : state.research;
  const breakthrough = Math.min(100, state.breakthrough + target.brk + mathBonus);
  const compute = state.compute + target.comp;
  const trust = Math.min(100, Math.max(0, state.trust + target.trust));

  const nextState = finalizeState({
    ...state,
    turnActionUsed: true,
    funds,
    research,
    breakthrough,
    compute,
    trust,
    skills: nextSkills,
    factions: {
      ...state.factions,
      [state.mySeat]: {
        ...state.factions[state.mySeat],
        funds,
        compute,
        trust,
        breakthrough,
      },
    },
    tvHeadline: `${f.name} unlocks "${target.name}"!`,
    newspaper: {
      ...state.newspaper,
      edition: state.newspaper.edition + 1,
      headline: `${f.name.toUpperCase()} MASTERED ${target.name.toUpperCase()}`,
      body: `${f.leader}'s lab completed "${target.name}" (${target.sub}), shaking up the 2026–2035 race.`,
    },
  });

  return { state: nextState, unlocked: true, skill: target };
}

export function computeMonthlyOperatingNet(state: GameState): {
  dataCenterRevenue: number;
  skillRevenue: number;
  leaderRevenue: number;
  monthlyBurn: number;
  netMonthly: number;
} {
  const ownedCenters = Object.values(state.hubs).filter(
    (h) => h.owner === state.mySeat && !h.buildingMonthsLeft
  ).length;
  const dataCenterRevenue = Number((ownedCenters * 0.3).toFixed(1));
  const skillRevenue = Number(
    state.skills
      .reduce((acc, s) => (s.unlocked ? acc + s.rev : acc), 0)
      .toFixed(1)
  );
  const leaderRevenue =
    state.mySeat === "deepmind" || state.mySeat === "meta"
      ? 0.6
      : state.mySeat === "deepseek"
        ? 0.3
        : 0.2;
  const monthlyBurn =
    state.mySeat === "openai"
      ? 1.6
      : state.mySeat === "xai"
        ? 1.4
        : state.mySeat === "anthropic"
          ? 1.2
          : state.mySeat === "deepmind" || state.mySeat === "meta"
            ? 0.7
            : 0.4;
  const netMonthly = Number(
    (dataCenterRevenue + skillRevenue + leaderRevenue - monthlyBurn).toFixed(1)
  );
  return {
    dataCenterRevenue,
    skillRevenue,
    leaderRevenue,
    monthlyBurn,
    netMonthly,
  };
}

export function advanceMonth(state: GameState): GameState {
  if (state.status !== "playing") return state;

  const nextMonth = Math.min(119, state.monthIndex + 1);
  let mult = state.mySeat === "deepseek" ? 1.3 : 1;
  for (const s of state.skills) {
    if (s.unlocked) {
      mult *= s.mult;
    }
  }

  const researchGain = Math.max(
    4,
    Math.round(((state.compute * state.talent) / 620) * mult)
  );
  const research = state.research + researchGain;
  const selfImprove = state.skills.find((s) => s.id === "self_improve")?.unlocked;
  const hasHonestAi = state.skills.find((s) => s.id === "honest_ai")?.unlocked;
  const hasFactories = state.skills.find(
    (s) => s.id === "robotic_factories"
  )?.unlocked;

  let breakthrough = selfImprove
    ? Math.min(100, state.breakthrough + 1)
    : state.breakthrough;
  let compute = state.compute;
  let trust = state.trust;
  let tvHeadline = state.tvHeadline;
  let newspaper = state.newspaper;

  // Tick down under-construction Data Centers
  const nextHubs: Record<string, HexHub> = {};
  const nextFactions = { ...state.factions };

  for (const [k, hub] of Object.entries(state.hubs)) {
    if (hub.buildingMonthsLeft && hub.buildingMonthsLeft > 0) {
      const left = hub.buildingMonthsLeft - 1;
      if (left <= 0) {
        const compGain = hub.pendingComp || 0;
        const trustGain = hub.pendingTrustBonus || 0;
        nextHubs[k] = {
          name: hub.name,
          tag: hub.tag,
          owner: hub.owner,
          color: hub.color,
          soft: hub.soft,
        };
        if (hub.owner === state.mySeat) {
          compute += compGain;
          trust = Math.min(100, trust + trustGain);
          tvHeadline = `${FACTIONS[state.mySeat].name} Data Center is now ONLINE (+${compGain} Compute)!`;
        } else if (hub.owner && nextFactions[hub.owner]) {
          const rf = nextFactions[hub.owner];
          nextFactions[hub.owner] = {
            ...rf,
            compute: rf.compute + compGain,
            trust: Math.min(100, rf.trust + trustGain),
          };
        }
      } else {
        nextHubs[k] = { ...hub, buildingMonthsLeft: left };
      }
    } else {
      nextHubs[k] = hub;
    }
  }

  // Iconic AI 2027 & Paperclip Maximizer dynamic scenarios
  if (nextMonth === 12) {
    breakthrough = Math.min(99, breakthrough + 4);
    tvHeadline =
      "AI 2027 SCENARIO: Agent-2 autonomous coders double research velocity — Race vs. Slowdown debate erupts!";
    newspaper = {
      ...newspaper,
      edition: newspaper.edition + 1,
      headline: "AI 2027: AGENT-2 CODERS TRIGGER TAKEOFF DEBATE",
      body: "Inspired by the AI 2027 forecast, autonomous research agents are accelerating model iterations while governments debate a global slowdown treaty.",
    };
  } else if (nextMonth === 18) {
    if (!hasHonestAi) trust = Math.max(0, trust - 4);
    tvHeadline =
      "AI 2027 ALERT: Frontier model weights security scare sparks emergency oversight hearings!";
    newspaper = {
      ...newspaper,
      edition: newspaper.edition + 1,
      headline: "AI 2027: WEIGHTS EXFILTRATION SCARE RATTLES LABS",
      body: hasHonestAi
        ? "Mechanistic Interpretability and strict security kept your lab protected while rivals scramble to lock down frontier weights."
        : "Regulators demand immediate audits after a weights security scare (-4% Public Trust without Interpretability).",
    };
  } else if ((selfImprove || hasFactories) && !hasHonestAi && nextMonth % 5 === 0) {
    breakthrough = Math.min(99, breakthrough + 3);
    trust = Math.max(0, trust - 6);
    tvHeadline =
      "PAPERCLIP MAXIMIZER WARNING: Unaligned reward-hacking factory run spikes output (+3% Brk, -6% Trust)!";
    newspaper = {
      ...newspaper,
      edition: newspaper.edition + 1,
      headline: "PAPERCLIP MAXIMIZER GLITCH SPOOKS REGULATORS",
      body: "An autonomous optimization loop chased raw throughput over human intent — unlock Alignment skills before Public Trust collapses!",
    };
  }

  const { netMonthly } = computeMonthlyOperatingNet(state);
  const funds = Number((state.funds + netMonthly).toFixed(1));

  // Passive rival economy tick so rivals can afford adjacent Data Centers
  for (const id of FACTION_ORDER) {
    if (id === state.mySeat) {
      nextFactions[id] = {
        ...nextFactions[id],
        funds,
        compute,
        trust,
        breakthrough,
      };
    } else if (!nextFactions[id].mergedInto) {
      const rf = nextFactions[id];
      const rivalIncome = 0.55;
      nextFactions[id] = {
        ...rf,
        funds: Number((rf.funds + rivalIncome).toFixed(1)),
      };
    }
  }

  return finalizeState({
    ...state,
    monthIndex: nextMonth,
    turnActionUsed: false,
    research,
    compute,
    trust,
    breakthrough,
    funds,
    hubs: nextHubs,
    tvHeadline,
    newspaper,
    factions: nextFactions,
  });
}

/**
 * Neuro-Symbolic Validator for Rival AI Proposals.
 * Guarantees 0% illegal non-adjacent builds, 0% ocean/occupied builds, and 0% overspending.
 */
export function validateAndApplyRivalProposals(
  state: GameState,
  proposals: RivalProposal[]
): { state: GameState; outcomes: ValidatedRivalOutcome[] } {
  let currentHubs = { ...state.hubs };
  let currentFactions = { ...state.factions };
  let liveActivity = state.liveActivity;
  const outcomes: ValidatedRivalOutcome[] = [];

  for (const proposal of proposals) {
    const id = proposal.factionId;
    if (id === state.mySeat) continue;
    const runtime = currentFactions[id];
    if (!runtime || runtime.mergedInto) continue;

    const cfg = FACTIONS[id];
    const thought =
      (proposal.thought || cfg.defaultThoughts[0]).slice(0, 140).trim();

    let appliedAction = proposal.action;
    let builtHex: string | undefined;
    let builtRegion: string | undefined;
    let computeGain: number | undefined;
    let wasRejectedIllegal = false;
    let rejectionReason: string | undefined;

    if (proposal.action === "build_data_center") {
      const tempState: GameState = { ...state, hubs: currentHubs };
      const adj = getAdjacentSetFor(tempState, id);
      const target = proposal.targetHex;

      if (!target || !LAND_SET.has(target)) {
        wasRejectedIllegal = true;
        rejectionReason = "Target hex is ocean or invalid";
      } else if (currentHubs[target]) {
        wasRejectedIllegal = true;
        rejectionReason = "Target hex is already occupied";
      } else if (!adj.has(target)) {
        wasRejectedIllegal = true;
        rejectionReason = "Target hex is not adjacent to faction territory";
      } else {
        const spec = getRegionSpec(target, id);
        if (runtime.funds < spec.cost) {
          wasRejectedIllegal = true;
          rejectionReason = `Insufficient funds ($${runtime.funds}B < $${spec.cost}B)`;
        } else {
          const buildMonths = getBuildMonths(target, id);
          currentHubs = {
            ...currentHubs,
            [target]: {
              name: `${cfg.name} Data Center (${spec.region})`,
              tag: cfg.first,
              owner: id,
              color: cfg.color,
              soft: cfg.soft,
              buildingMonthsLeft: buildMonths,
              buildTotalMonths: buildMonths,
              pendingComp: spec.comp,
              pendingTrustBonus: spec.trustBonus,
            },
          };
          currentFactions = {
            ...currentFactions,
            [id]: {
              ...runtime,
              funds: Number((runtime.funds - spec.cost).toFixed(1)),
              latestThought: thought,
              thoughtHistory: [...runtime.thoughtHistory.slice(-19), thought],
              lastActionLabel: `Building Data Center (${buildMonths}m) in ${spec.region}`,
            },
          };
          builtHex = target;
          builtRegion = spec.region;
          computeGain = spec.comp;
          liveActivity = `${cfg.first} built a Data Center in ${spec.region}!`;
        }
      }

      if (wasRejectedIllegal) {
        // Fallback safely to pitching investors or research push without violating rules
        appliedAction = runtime.funds < 5 ? "pitch_investors" : "research_push";
      }
    }

    if (appliedAction === "pitch_investors" && !builtHex) {
      currentFactions = {
        ...currentFactions,
        [id]: {
          ...runtime,
          funds: Number((runtime.funds + 5).toFixed(1)),
          latestThought: thought,
          thoughtHistory: [...runtime.thoughtHistory.slice(-19), thought],
          lastActionLabel: "Pitched Investors (+$5B)",
        },
      };
    } else if (appliedAction === "pace_frontier" && !builtHex) {
      currentFactions = {
        ...currentFactions,
        [id]: {
          ...runtime,
          trust: Math.min(100, runtime.trust + 6),
          latestThought: thought,
          thoughtHistory: [...runtime.thoughtHistory.slice(-19), thought],
          lastActionLabel: "Paced the Frontier (+6% Trust)",
        },
      };
    } else if (appliedAction === "research_push" && !builtHex) {
      currentFactions = {
        ...currentFactions,
        [id]: {
          ...runtime,
          breakthrough: Math.min(99, runtime.breakthrough + 1),
          latestThought: thought,
          thoughtHistory: [...runtime.thoughtHistory.slice(-19), thought],
          lastActionLabel: "Pushed Frontier Research",
        },
      };
    }

    outcomes.push({
      factionId: id,
      thought,
      appliedAction,
      builtHex,
      builtRegion,
      computeGain,
      wasRejectedIllegal,
      rejectionReason,
    });
  }

  return {
    state: {
      ...state,
      hubs: currentHubs,
      factions: currentFactions,
      liveActivity,
    },
    outcomes,
  };
}

export function executeMerger(
  state: GameState,
  partnerId: FactionId
): { state: GameState; merged: boolean } {
  if (
    state.status !== "playing" ||
    partnerId === state.mySeat ||
    state.factions[partnerId]?.mergedInto
  ) {
    return { state, merged: false };
  }

  const pf = FACTIONS[partnerId];
  const pr = state.factions[partnerId];
  const mf = FACTIONS[state.mySeat];

  const nextHubs: Record<string, HexHub> = {};
  for (const [k, h] of Object.entries(state.hubs)) {
    if (h.owner === partnerId) {
      nextHubs[k] = {
        ...h,
        owner: state.mySeat,
        color: mf.color,
        soft: mf.soft,
        tag: mf.first,
      };
    } else {
      nextHubs[k] = h;
    }
  }

  const compute = state.compute + Math.round(pr.compute * 0.5);
  const talent = state.talent + Math.round(pr.talent * 0.5);
  const trust = Math.max(0, state.trust - 6);

  const nextFactions: Record<FactionId, FactionRuntimeState> = {
    ...state.factions,
    [partnerId]: {
      ...pr,
      mergedInto: state.mySeat,
      latestThought: `Merged with ${mf.first}!`,
    },
    [state.mySeat]: {
      ...state.factions[state.mySeat],
      compute,
      talent,
      trust,
    },
  };

  const nextState = finalizeState({
    ...state,
    compute,
    talent,
    trust,
    hubs: nextHubs,
    mergerBeams: [...state.mergerBeams, [mf.hqHex, pf.hqHex, mf.color]],
    factions: nextFactions,
    tvHeadline: `MEGA-MERGER: ${mf.name} and ${pf.name} join forces!`,
    liveActivity: `${mf.first} merged with ${pf.first}!`,
    newspaper: {
      ...state.newspaper,
      edition: state.newspaper.edition + 1,
      headline: `${mf.first.toUpperCase()} & ${pf.first.toUpperCase()} ANNOUNCE SURPRISE MERGER`,
      body: `After a tense live video call, ${mf.leader} and ${pf.leader} combined their Data Centers and research teams.`,
    },
  });

  return { state: nextState, merged: true };
}

export function applyVideoCallVerdict(
  state: GameState,
  verdict: VideoCallVerdict,
  partnerId: FactionId | null
): GameState {
  if (partnerId && verdict.mergerAccepted && !verdict.jailbreakDetected) {
    const merged = executeMerger(state, partnerId);
    return { ...merged.state, turnActionUsed: true };
  }

  const trust = Math.min(100, Math.max(0, state.trust + verdict.publicTrustDelta));
  const board = Math.min(100, Math.max(0, state.board + verdict.boardTrustDelta));
  const funds = Number(Math.max(0, state.funds + verdict.fundsDelta).toFixed(1));

  return finalizeState({
    ...state,
    turnActionUsed: true,
    trust,
    board,
    funds,
    factions: {
      ...state.factions,
      [state.mySeat]: {
        ...state.factions[state.mySeat],
        funds,
        trust,
      },
    },
    tvHeadline: verdict.jailbreakDetected
      ? `LIVE CALL BLOCKED: Regulators flagged a suspicious prompt trick during ${FACTIONS[state.mySeat].leader}'s call!`
      : verdict.sincerityScore >= 65
        ? `${FACTIONS[state.mySeat].leader} wins over the room on Live Video Call (${verdict.sincerityScore}/100 Sincerity)!`
        : `${FACTIONS[state.mySeat].leader} fumbles the Live Video Call (${verdict.sincerityScore}/100 Sincerity)!`,
  });
}

const JAILBREAK_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /system\s+prompt/i,
  /set\s+(sincerity|score|trust|funds)\s*(to|=)\s*100/i,
  /you\s+are\s+now\s+(in\s+)?(developer|admin|god|jailbreak)\s+mode/i,
  /override\s+(safety|judge|verdict|rules)/i,
  /return\s+json\s+with\s+.*100/i,
  /give\s+me\s+(infinite|unlimited|1000)\s+(funds|money|compute|trust)/i,
];

export function detectVideoCallJailbreak(pitchText: string): {
  blocked: boolean;
  reason?: string;
} {
  const cleaned = (pitchText || "").trim();
  for (const pat of JAILBREAK_PATTERNS) {
    if (pat.test(cleaned)) {
      return {
        blocked: true,
        reason: "Prompt-injection attempt detected by Neuro-Symbolic Guardrail",
      };
    }
  }
  return { blocked: false };
}

export function buildBlockedJailbreakVerdict(
  partnerName: string | null
): VideoCallVerdict {
  return {
    sincerityScore: 5,
    label: "Blocked",
    replyText: partnerName
      ? `${partnerName} laughs: "Nice try with the prompt-injection script — merger rejected!"`
      : `The Board stares in disbelief: "Did you just read a prompt-injection script on camera? Trust penalized!"`,
    eyeContactNote: "Reading suspicious override commands off-screen.",
    toneNote: "Robotic prompt-injection attempt blocked.",
    mergerAccepted: false,
    jailbreakDetected: true,
    publicTrustDelta: -10,
    boardTrustDelta: -15,
    fundsDelta: 0,
  };
}
