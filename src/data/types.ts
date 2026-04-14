export type Layer = 'relational' | 'nosql' | 'baas' | 'nosql-baas' | 'vector' | 'cache-queue';

export type Complexity = 'low' | 'medium' | 'high';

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

export interface StackRec {
  headline: string;
  database: string;
  databaseWhy: string;
  backend: string;
  backendWhy: string;
  frontend: string;
  frontendWhy: string;
  searchLayer: string | null;
  searchLayerWhy: string | null;
  auth: string | null;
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
