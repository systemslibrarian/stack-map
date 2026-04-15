export type Layer = 'relational' | 'nosql' | 'baas' | 'nosql-baas' | 'vector' | 'cache-queue';
export type Complexity = 'low' | 'medium' | 'high';
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type LockInRisk = 'low' | 'medium' | 'high';
export type Mode = 'beginner' | 'advanced';

export interface Database {
  id: string;
  name: string;
  type: Layer;
  tagline: string;
  managed: boolean;
  searchBuiltIn: string | false;
  authBuiltIn: boolean;
  openSource: boolean;
  selfHostable: boolean;
  freeTier: boolean;
  scalability: 1 | 2 | 3 | 4 | 5;
  devExp: 1 | 2 | 3 | 4 | 5;
  bestFor: string[];
  avoid: string[];
  pricing: string;
  url: string;
}

export interface Tradeoffs {
  pros: string[];
  cons: string[];
  complexityText: string;
  costExpectation: string;
  lockInRisk: LockInRisk;
}

export interface CostTier {
  freeTierViable: boolean;
  hobby: string;
  production: string;
}

export interface AltOptions {
  cheaper: string;
  moreScalable: string;
  simpler: string;
}

export interface WhenToSwitch {
  condition: string;
  nextStack: string;
}

export interface Confidence {
  level: ConfidenceLevel;
  context: string;
}

export interface StackRec {
  headline: string;
  // Core stack
  database: string;
  databaseWhy: string;
  backend: string;
  backendWhy: string;
  frontend: string;
  frontendWhy: string;
  searchLayer: string | null;
  searchLayerWhy: string | null;
  auth: string | null;
  // Decision reasoning
  whyWon: string;
  // Tradeoffs
  tradeoffs: Tradeoffs;
  // Confidence
  confidence: Confidence;
  // Scale signal
  whenToSwitch: WhenToSwitch;
  // Actionable output
  nextSteps: string[];
  starterPrompt: string;
  suggestedSchema: string | null;
  costTier: CostTier;
  altOptions: AltOptions;
  // Existing / legacy fields
  costEstimate: string;
  complexity: Complexity;
  alternatives: string[];
  caveat: string | null;
}

export interface Question {
  id: string;
  label: string;
  hint?: string;
  opts: { v: string; l: string }[];
}

// ── Comparison types ──────────────────────────────────────

export interface ComparisonCategory {
  name: string;
  winner: 'left' | 'right' | 'tie';
  leftScore: number;   // 1–5
  rightScore: number;  // 1–5
  notes: string;
}

export interface ComparisonResult {
  left: string;
  right: string;
  categories: ComparisonCategory[];
  overallWinner: 'left' | 'right' | 'tie';
  recommendation: string;
  whenLeft: string;
  whenRight: string;
}
