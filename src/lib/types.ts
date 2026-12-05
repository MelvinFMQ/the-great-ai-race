export type FactionId =
  | "deepseek"
  | "deepmind"
  | "openai"
  | "anthropic"
  | "xai"
  | "meta";

export interface FactionConfig {
  id: FactionId;
  name: string;
  leader: string;
  first: string;
  hq: string;
  hqHex: string;
  color: string;
  soft: string;
  bgGrad: string;
  skin: string;
  hair: string;
  glasses: boolean;
  outfit: string;
  pros: string;
  cons: string;
  startingFunds: number;
  startingTalent: number;
  startingCompute: number;
  startingTrust: number;
  startingBreakthrough: number;
  defaultThoughts: string[];
}

export interface FactionRuntimeState {
  id: FactionId;
  funds: number;
  talent: number;
  compute: number;
  trust: number;
  breakthrough: number;
  mergedInto: FactionId | null;
  latestThought: string;
  thoughtHistory: string[];
  lastActionLabel?: string;
}

export interface HexHub {
  name: string;
  tag: string;
  owner: FactionId | null;
  color: string;
  soft: string;
  buildingMonthsLeft?: number;
  buildTotalMonths?: number;
  pendingComp?: number;
  pendingTrustBonus?: number;
}

export interface RegionSpec {
  region: string;
  cost: number;
  comp: number;
  trustBonus: number;
  note: string;
}

export type SkillDomain =
  | "finance"
  | "coding"
  | "robotics"
  | "biotech"
  | "mathematics"
  | "empathy";

export type SkillCostType = "funds" | "talent" | "compute" | "research";

export interface SkillNode {
  id: string;
  domain: SkillDomain;
  name: string;
  sub: string;
  cost: number;
  costType: SkillCostType;
  col: number;
  row: number;
  reqs: string[];
  brk: number;
  comp: number;
  trust: number;
  rev: number;
  mult: number;
  unlocked: boolean;
}

export type PlayerActionKind = "raise" | "pace" | "honeypot";

export interface StockQuote {
  company: string;
  price: string;
  change: string;
}

export interface WorldSeedSnapshot {
  startingDateLabel: string;
  electricityVsChips: string;
  neutralGround: string;
  marketBaseline: string;
  stocks: StockQuote[];
  leadHeadline: string;
  leadBody: string;
  groundedWithSearch: boolean;
  sources?: string[];
}

export interface BoardFxEvent {
  id: string;
  hexKey: string;
  color: string;
  label: string;
}

export interface NewspaperState {
  edition: number;
  headline: string;
  body: string;
  imageDataUrl: string | null;
  caption: string;
}

export type GameStatus =
  | "playing"
  | "won_superintelligence"
  | "won_global_trust"
  | "finished_2035"
  | "lost_bankrupt"
  | "lost_uprising"
  | "lost_board_coup";

export interface GameState {
  roomCode: string;
  mySeat: FactionId;
  monthIndex: number; // 0..119 (Jan 2026 -> Dec 2035)
  turnActionUsed: boolean;
  funds: number;
  talent: number;
  compute: number;
  research: number;
  trust: number;
  board: number;
  breakthrough: number;
  status: GameStatus;
  statusMessage: string | null;
  warningMessage: string | null;
  hubs: Record<string, HexHub>;
  mergerBeams: Array<[string, string, string]>;
  skills: SkillNode[];
  factions: Record<FactionId, FactionRuntimeState>;
  tvHeadline: string;
  liveActivity: string;
  newspaper: NewspaperState;
}

export type RivalProposedActionType =
  | "build_data_center"
  | "pitch_investors"
  | "pace_frontier"
  | "research_push";

export interface RivalProposal {
  factionId: FactionId;
  thought: string;
  action: RivalProposedActionType;
  targetHex?: string;
}

export interface ValidatedRivalOutcome {
  factionId: FactionId;
  thought: string;
  appliedAction: RivalProposedActionType;
  builtHex?: string;
  builtRegion?: string;
  computeGain?: number;
  wasRejectedIllegal: boolean;
  rejectionReason?: string;
}

export interface VideoCallVerdict {
  sincerityScore: number; // 0..100
  label: "Sincere" | "Mixed" | "Shady" | "Blocked";
  replyText: string;
  eyeContactNote: string;
  toneNote: string;
  mergerAccepted: boolean;
  jailbreakDetected: boolean;
  publicTrustDelta: number;
  boardTrustDelta: number;
  fundsDelta: number;
  poweredByGemini?: boolean;
}
