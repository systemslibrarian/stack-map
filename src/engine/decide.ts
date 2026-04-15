import type { StackRec } from '../data/types';

/** Partial rec with only the original fields — enrichment fills in the rest */
interface CoreRec {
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
  complexity: 'low' | 'medium' | 'high';
  alternatives: string[];
  caveat: string | null;
  _whyWon?: string;
  _pros?: string[];
  _cons?: string[];
  _lockIn?: 'low' | 'medium' | 'high';
  _confidenceLevel?: 'high' | 'medium' | 'low';
  _confidenceContext?: string;
  _switchCondition?: string;
  _switchNext?: string;
  _schema?: string;
  _cheaperAlt?: string;
  _scalableAlt?: string;
  _simplerAlt?: string;
}

function enrich(core: CoreRec, scenario: string, answers: Record<string, string>): StackRec {
  const teamSize = answers.teamSize || 'solo';
  const budget = answers.budget || 'free';
  const experience = answers.experience || 'intermediate';

  const frontendName = core.frontend.split(' on ')[0].split(' (')[0].trim();
  const backendName = core.backend.split(' on ')[0].split(' (')[0].trim();
  const dbName = core.database.split(' (')[0].trim();

  const whyWon = core._whyWon ||
    `${dbName} was selected because it matches your ${scenario.replace(/-/g, ' ')} requirements at the ${teamSize} team level within a ${budget} budget. ${core.databaseWhy.split('.')[0]}.`;

  const pros = core._pros || [
    core.databaseWhy.split('.')[0] + '.',
    core.backendWhy ? core.backendWhy.split('.')[0] + '.' : 'Efficient backend architecture.',
    core.frontendWhy ? core.frontendWhy.split('.')[0] + '.' : 'Solid developer experience.',
  ];

  const cons = core._cons || [
    core.caveat || 'Ensure you test with realistic data volumes before committing.',
    core.complexity === 'high' ? 'Higher complexity requires experienced developers.' : 'May require migration if requirements change significantly.',
  ];

  const lockIn = core._lockIn || (
    core.database.toLowerCase().includes('firebase') ? 'high' :
    core.database.toLowerCase().includes('supabase') ? 'low' :
    core.database.toLowerCase().includes('mongodb atlas') ? 'medium' :
    core.database.toLowerCase().includes('retool') ? 'high' :
    'medium'
  );

  const tradeoffs = {
    pros,
    cons,
    complexityText: core.complexity === 'low' ? 'Low — suitable for solo developers and small teams' :
                     core.complexity === 'medium' ? 'Medium — plan 1-2 weeks for initial setup and configuration' :
                     'High — expect 3-4 weeks of setup and some ongoing operational complexity',
    costExpectation: core.costEstimate,
    lockInRisk: lockIn,
  };

  const confidenceLevel = core._confidenceLevel || (
    experience === 'beginner' ? (core.complexity === 'low' ? 'high' : 'medium') :
    teamSize === 'enterprise' ? (core.complexity === 'high' ? 'medium' : 'high') :
    'high'
  );

  const confidenceContext = core._confidenceContext || (
    confidenceLevel === 'high' ? `High confidence for ${teamSize === 'solo' ? 'solo developers' : teamSize === 'small' ? 'small teams' : 'enterprise teams'} building ${scenario.replace(/-/g, ' ')} apps.` :
    confidenceLevel === 'medium' ? `Medium confidence — review tradeoffs carefully for your ${teamSize} team context.` :
    `Lower confidence — this stack may need customization for your specific requirements.`
  );

  const confidence = { level: confidenceLevel, context: confidenceContext };

  const whenToSwitch = {
    condition: core._switchCondition || (
      core.complexity === 'low' ? 'When you exceed 10K daily active users or need features not supported by the managed service.' :
      core.complexity === 'medium' ? 'When you hit the limits of the free/hobby tier or need multi-region deployment.' :
      'When operational overhead exceeds your team\'s capacity or costs become prohibitive.'
    ),
    nextStack: core._switchNext || (
      core.alternatives.length > 0 ? `Consider migrating to ${core.alternatives[0]}.` : 'Evaluate a custom self-hosted solution.'
    ),
  };

  const nextSteps = [
    `Create ${frontendName} project: \`npx create-next-app@latest\` or \`npm create vite@latest\``,
    `Set up ${backendName}: configure environment variables, install SDK`,
    `Configure ${dbName}: create database, define schema, set up connection`,
    core.auth ? `Add authentication: integrate ${core.auth}` : 'Skip auth (not required for this scenario)',
    core.searchLayer ? `Add search layer: configure ${core.searchLayer}` : 'No additional search layer needed',
    'Deploy: push to Git, connect to hosting platform, verify production build',
  ];

  const starterPrompt = `You are a senior full-stack engineer. Build a ${scenario.replace(/-/g, ' ')} application using this stack:
- Frontend: ${core.frontend}
- Backend: ${core.backend}
- Database: ${core.database}${core.searchLayer ? `\n- Search: ${core.searchLayer}` : ''}${core.auth ? `\n- Auth: ${core.auth}` : ''}

Requirements:
1. Set up the project structure with proper TypeScript configuration
2. Create the database schema and migrations
3. Implement the ${core.auth ? 'authenticated ' : ''}API layer
4. Build the frontend with responsive design
5. Add error handling and loading states
6. Configure deployment

Provide complete, production-ready code with proper error handling.`;

  const suggestedSchema = core._schema || (
    core.database.includes('Firestore') || core.database.includes('None') ? null :
    `-- Core tables for ${scenario.replace(/-/g, ' ')} app
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ${scenario === 'saas' ? 'organizations' : 'items'} (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ${scenario === 'saas' ? 'name TEXT NOT NULL,\n  owner_id UUID REFERENCES users(id)' : 'title TEXT NOT NULL,\n  content TEXT,\n  user_id UUID REFERENCES users(id)'},
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);`
  );

  const isFree = core.costEstimate.startsWith('$0');
  const costTier = {
    freeTierViable: isFree,
    hobby: isFree ? '$0 — free tier covers development and small production' : core.costEstimate.split('–')[0].trim(),
    production: core.costEstimate.includes('–') ? core.costEstimate.split('–')[1].trim() : core.costEstimate,
  };

  const altOptions = {
    cheaper: core._cheaperAlt || (core.alternatives.find(a => a.toLowerCase().includes('free') || a.toLowerCase().includes('supabase') || a.toLowerCase().includes('pocketbase')) || core.alternatives[0] || 'Self-host open-source alternatives'),
    moreScalable: core._scalableAlt || (core.alternatives.find(a => a.toLowerCase().includes('aws') || a.toLowerCase().includes('planet') || a.toLowerCase().includes('cockroach')) || core.alternatives[0] || 'AWS managed services'),
    simpler: core._simplerAlt || (core.alternatives.find(a => a.toLowerCase().includes('firebase') || a.toLowerCase().includes('pocketbase') || a.toLowerCase().includes('appwrite')) || core.alternatives[core.alternatives.length - 1] || 'Firebase for simplicity'),
  };

  return {
    headline: core.headline,
    database: core.database,
    databaseWhy: core.databaseWhy,
    backend: core.backend,
    backendWhy: core.backendWhy,
    frontend: core.frontend,
    frontendWhy: core.frontendWhy,
    searchLayer: core.searchLayer,
    searchLayerWhy: core.searchLayerWhy,
    auth: core.auth,
    whyWon,
    tradeoffs,
    confidence,
    whenToSwitch,
    nextSteps,
    starterPrompt,
    suggestedSchema,
    costTier,
    altOptions,
    costEstimate: core.costEstimate,
    complexity: core.complexity,
    alternatives: core.alternatives,
    caveat: core.caveat,
  };
}

export function decide(scenarioId: string, answers: Record<string, string>): StackRec {
  switch (scenarioId) {
    case 'search-web': return decideSearchWeb(answers);
    case 'realtime': return decideRealtime(answers);
    case 'ai-app': return decideAiApp(answers);
    case 'internal-tool': return decideInternalTool(answers);
    case 'mobile': return decideMobile(answers);
    case 'saas': return decideSaas(answers);
    default: throw new Error(`Unknown scenario: ${scenarioId}`);
  }
}

function decideSearchWeb(a: Record<string, string>): StackRec {
  if (a.searchType === 'semantic') {
    return enrich({
      headline: 'Supabase pgvector + Next.js',
      database: 'Supabase (pgvector extension)',
      databaseWhy: 'pgvector stores embeddings alongside your relational data in one database — no separate vector service needed.',
      backend: 'Supabase Edge Functions + OpenAI Embeddings API',
      backendWhy: 'Edge Functions run close to users and call the embeddings API to convert queries into vectors at search time.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'Server components can call Supabase directly; Vercel deploys from git with zero config.',
      searchLayer: 'pgvector cosine similarity',
      searchLayerWhy: 'Semantic search compares meaning, not keywords — pgvector handles this natively in SQL.',
      auth: a.auth === 'yes' ? 'Supabase Auth (built-in)' : null,
      costEstimate: '$0 – $25/mo (Supabase free tier + OpenAI embeddings ~$0.0001/1K tokens)',
      complexity: 'medium',
      alternatives: ['Pinecone + Vercel AI SDK', 'Weaviate Cloud', 'Qdrant Cloud'],
      caveat: 'Embedding API costs scale with document count — pre-compute embeddings at ingest time, not query time.',
    }, 'search-web', a);
  }

  if (a.dataType === 'document' && (a.searchType === 'fuzzy' || a.size === 'large')) {
    return enrich({
      headline: 'MongoDB Atlas + Atlas Search',
      database: 'MongoDB Atlas (M10+ for Atlas Search)',
      databaseWhy: 'Document model fits nested/flexible data naturally. Atlas Search adds fuzzy matching on the same cluster.',
      backend: 'Node.js + Express on Render',
      backendWhy: 'MongoDB\'s Node.js driver is best-in-class. Render provides simple deployment with free tier.',
      frontend: 'React (Vite) on Vercel',
      frontendWhy: 'Vite is fast, React has the largest ecosystem for building search UIs.',
      searchLayer: 'Atlas Search (Lucene-based)',
      searchLayerWhy: 'Runs on the same cluster as your data — no separate search service to sync.',
      auth: a.auth === 'yes' ? 'Auth.js (NextAuth) or Clerk' : null,
      costEstimate: '$57 – $100/mo (M10 cluster required for Atlas Search)',
      complexity: 'medium',
      alternatives: ['Supabase + Meilisearch', 'Elasticsearch + PostgreSQL', 'Typesense Cloud'],
      caveat: 'Atlas Search requires M10 tier ($57/mo minimum) — the free M0 cluster does not support it.',
    }, 'search-web', a);
  }

  if (a.dataType === 'document' && a.auth === 'yes') {
    return enrich({
      headline: 'Firebase Firestore + Firebase Auth',
      database: 'Firebase Firestore',
      databaseWhy: 'Document model with built-in auth and real-time sync — no backend code needed for basic CRUD.',
      backend: 'Firebase (serverless — no separate backend)',
      backendWhy: 'Firestore security rules handle authorization. Cloud Functions for server-side logic.',
      frontend: 'React (Vite) on Firebase Hosting',
      frontendWhy: 'Firebase Hosting integrates tightly with Firestore and Auth for single-command deploys.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Firebase Auth (email, Google, GitHub, phone)',
      costEstimate: '$0 – $25/mo (Spark free tier covers most small apps)',
      complexity: 'low',
      alternatives: ['Supabase', 'Appwrite', 'AWS Amplify'],
      caveat: 'Firestore has no built-in full-text search — add Algolia or Typesense if users need keyword search later.',
    }, 'search-web', a);
  }

  if (a.dataType === 'document' && a.auth === 'no') {
    return enrich({
      headline: 'MongoDB Atlas free tier + React',
      database: 'MongoDB Atlas (M0 free tier)',
      databaseWhy: 'Free 512 MB cluster handles document queries well. No auth overhead needed.',
      backend: 'Node.js + Express on Render',
      backendWhy: 'Lightweight REST API to query MongoDB. Render free tier works for low-traffic apps.',
      frontend: 'React (Vite) on Vercel',
      frontendWhy: 'Fast builds, easy deployment, good developer experience.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: null,
      costEstimate: '$0/mo (Atlas M0 + Render free + Vercel free)',
      complexity: 'low',
      alternatives: ['Supabase free tier', 'Firebase Spark plan', 'CouchDB'],
      caveat: 'M0 free tier has no Atlas Search — if you need search later, you\'ll need to upgrade to M10 ($57/mo).',
    }, 'search-web', a);
  }

  if (a.dataType !== 'document' && a.searchType === 'fuzzy' && a.size !== 'small') {
    return enrich({
      headline: 'Supabase + Typesense Cloud',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Structured relational data in Postgres with Row Level Security for future auth needs.',
      backend: 'Supabase Edge Functions (sync worker)',
      backendWhy: 'Edge Functions sync Postgres data to Typesense on insert/update via database webhooks.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'InstantSearch.js widget library works great with Typesense for search UI components.',
      searchLayer: 'Typesense Cloud',
      searchLayerWhy: 'Purpose-built for typo-tolerant search with sub-50ms latency — handles medium/large datasets better than pg_trgm.',
      auth: a.auth === 'yes' ? 'Supabase Auth (built-in)' : null,
      costEstimate: '$0 – $30/mo (Supabase free + Typesense Cloud free tier up to 1M docs)',
      complexity: 'medium',
      alternatives: ['Meilisearch Cloud', 'Algolia', 'Elasticsearch'],
      caveat: 'You must keep Typesense in sync with Postgres — build a sync worker or use Supabase webhooks.',
    }, 'search-web', a);
  }

  if (a.dataType !== 'document' && a.searchType === 'fuzzy' && a.size === 'small') {
    return enrich({
      headline: 'Supabase + pg_trgm fuzzy search',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Postgres with pg_trgm extension handles fuzzy matching directly in SQL — no external service needed.',
      backend: 'Supabase (auto-generated REST API)',
      backendWhy: 'PostgREST auto-generates a REST API from your schema. No custom backend code needed.',
      frontend: 'React (Vite) or Next.js on Vercel',
      frontendWhy: 'Call Supabase JS client directly from the frontend for simple apps.',
      searchLayer: 'pg_trgm (PostgreSQL extension)',
      searchLayerWhy: 'Trigram matching handles typos in SQL. For under 10K records, performance is excellent with a GIN index.',
      auth: a.auth === 'yes' ? 'Supabase Auth (built-in)' : null,
      costEstimate: '$0/mo (Supabase free tier)',
      complexity: 'low',
      alternatives: ['Typesense Cloud', 'Meilisearch', 'Fuse.js (client-side)'],
      caveat: 'pg_trgm slows down on large datasets — if you outgrow 10K records, move to Typesense or Meilisearch.',
    }, 'search-web', a);
  }

  if (a.dataType !== 'document' && a.searchType === 'fulltext' && a.size === 'large') {
    return enrich({
      headline: 'Neon + Meilisearch + Render',
      database: 'Neon (serverless PostgreSQL)',
      databaseWhy: 'Neon auto-pauses when idle, keeping costs near zero. Great for large datasets that aren\'t always queried.',
      backend: 'Node.js worker on Render',
      backendWhy: 'Syncs Postgres data to Meilisearch. Render provides persistent background workers.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'Meilisearch has an InstantSearch-compatible frontend SDK for fast search UI.',
      searchLayer: 'Meilisearch (self-hosted on Render or Meilisearch Cloud)',
      searchLayerWhy: 'Fast, typo-tolerant, and relevance-tuned out of the box — better than Postgres FTS at 500K+ rows.',
      auth: a.auth === 'yes' ? 'Auth.js or Clerk' : null,
      costEstimate: '$7 – $40/mo (Neon free + Meilisearch Cloud ~$30/mo or self-hosted on Render $7/mo)',
      complexity: 'high',
      alternatives: ['Supabase + Typesense', 'Algolia', 'Elasticsearch'],
      caveat: 'Two systems to keep in sync (Postgres + Meilisearch) — budget time for the sync worker and error handling.',
    }, 'search-web', a);
  }

  if (a.dataType !== 'document' && a.searchType === 'fulltext') {
    return enrich({
      headline: 'Supabase full-text search',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Postgres FTS with tsvector/tsquery is built-in — no external search service needed for small/medium datasets.',
      backend: 'Supabase (auto-generated REST API)',
      backendWhy: 'PostgREST exposes full-text search via the .textSearch() client method.',
      frontend: 'React (Vite) or Next.js on Vercel',
      frontendWhy: 'Supabase JS client calls textSearch() directly. Simple and fast.',
      searchLayer: 'PostgreSQL FTS (built-in)',
      searchLayerWhy: 'tsvector indexes with language-aware stemming, ranking, and highlighting — all in SQL.',
      auth: a.auth === 'yes' ? 'Supabase Auth (built-in)' : null,
      costEstimate: '$0/mo (Supabase free tier)',
      complexity: 'low',
      alternatives: ['Meilisearch', 'Typesense', 'Algolia'],
      caveat: 'Postgres FTS doesn\'t handle typos — if users misspell queries often, add pg_trgm or switch to Typesense.',
    }, 'search-web', a);
  }

  // searchType === 'filter' (fallback)
  return enrich({
    headline: 'Supabase filters + React',
    database: 'Supabase (PostgreSQL)',
    databaseWhy: 'Structured data with filters maps perfectly to SQL WHERE clauses. Supabase auto-generates the API.',
    backend: 'Supabase (auto-generated REST API)',
    backendWhy: 'PostgREST handles filtering, pagination, and sorting out of the box. No custom backend.',
    frontend: 'React (Vite) on Vercel',
    frontendWhy: 'Supabase JS client supports .eq(), .gte(), .in() filters directly from React.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: a.auth === 'yes' ? 'Supabase Auth (built-in)' : null,
    costEstimate: '$0/mo (Supabase free tier)',
    complexity: 'low',
    alternatives: ['Firebase Firestore', 'Neon', 'PocketBase'],
    caveat: 'Filter-only UIs feel limited as data grows — plan to add full-text search if users start asking for a search bar.',
  }, 'search-web', a);
}

function decideRealtime(a: Record<string, string>): StackRec {
  if (a.rtType === 'collab') {
    return enrich({
      headline: 'Liveblocks + Supabase',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Stores the canonical document state. Liveblocks handles the real-time collaboration layer.',
      backend: 'Liveblocks (managed CRDT infrastructure)',
      backendWhy: 'Liveblocks provides conflict-free real-time editing — don\'t build CRDT sync yourself.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'Liveblocks has first-class React hooks. Next.js API routes handle webhook persistence.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Supabase Auth or Clerk',
      costEstimate: '$0 – $25/mo (Liveblocks free tier: 300 MAU, Supabase free tier)',
      complexity: 'medium',
      alternatives: ['Yjs + Hocuspocus', 'PartyKit', 'Convex'],
      caveat: 'Do not build CRDT conflict resolution yourself — it takes months to get right. Use Liveblocks or Yjs.',
    }, 'realtime', a);
  }

  if (a.rtType === 'dashboard') {
    return enrich({
      headline: 'Supabase Realtime + Next.js',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Supabase Realtime listens to Postgres changes via logical replication — your dashboard auto-updates on INSERT/UPDATE.',
      backend: 'Supabase (built-in Realtime)',
      backendWhy: 'No custom WebSocket server needed. Supabase broadcasts row-level changes to subscribed clients.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'React components subscribe to Supabase channels. Server components pre-render initial dashboard state.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Supabase Auth (built-in)',
      costEstimate: '$0 – $25/mo (Supabase free tier supports Realtime)',
      complexity: 'low',
      alternatives: ['Firebase Realtime Database', 'Pusher Channels', 'Convex'],
      caveat: 'Supabase Realtime has a 200 concurrent connections limit on free tier — upgrade to Pro for production dashboards.',
    }, 'realtime', a);
  }

  if (a.scale === 'large') {
    return enrich({
      headline: 'Pusher Channels + PostgreSQL',
      database: 'PostgreSQL (via Supabase or Neon)',
      databaseWhy: 'Postgres stores persistent data. Pusher handles the fan-out to thousands of concurrent WebSocket connections.',
      backend: 'Node.js on Render + Pusher Channels',
      backendWhy: 'Pusher manages WebSocket infrastructure at scale. Your backend publishes events via Pusher\'s REST API.',
      frontend: 'React (Vite) on Vercel',
      frontendWhy: 'Pusher\'s JS client integrates with any React app. No WebSocket management code needed.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Clerk or Auth.js',
      costEstimate: '$0 – $49/mo (Pusher Starter: free up to 200K messages/day. Growth: $49/mo)',
      complexity: 'medium',
      alternatives: ['Ably', 'Socket.IO on Fly.io', 'Supabase Realtime (Pro)'],
      caveat: 'Pusher charges by message volume and concurrent connections — costs spike with high-frequency events.',
    }, 'realtime', a);
  }

  // Default realtime
  return enrich({
    headline: 'Firebase Firestore realtime',
    database: 'Firebase Firestore',
    databaseWhy: 'Firestore\'s onSnapshot listener gives you real-time sync with zero WebSocket setup.',
    backend: 'Firebase (serverless — Cloud Functions for server logic)',
    backendWhy: 'No backend server to manage. Security rules handle authorization. Cloud Functions for complex events.',
    frontend: 'React (Vite) on Firebase Hosting',
    frontendWhy: 'Firebase JS SDK provides real-time listeners that trigger React re-renders automatically.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: 'Firebase Auth (built-in)',
    costEstimate: '$0 – $25/mo (Spark free tier for small apps. Blaze pay-as-you-go beyond limits)',
    complexity: 'low',
    alternatives: ['Supabase Realtime', 'Convex', 'Appwrite Realtime'],
    caveat: 'Firestore charges per document read — real-time listeners count each document change as a read.',
  }, 'realtime', a);
}

function decideAiApp(a: Record<string, string>): StackRec {
  if (a.aiType === 'search' || a.aiType === 'recommend') {
    return enrich({
      headline: 'Supabase pgvector + embeddings API',
      database: 'Supabase (pgvector extension)',
      databaseWhy: 'Store embeddings alongside your relational data. Cosine similarity search runs in SQL.',
      backend: 'Supabase Edge Functions + OpenAI or Cohere Embeddings',
      backendWhy: 'Edge Functions generate embeddings at ingest and query time. Supabase stores and searches them.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'Server actions call the embedding API and query Supabase. Results stream to the client.',
      searchLayer: 'pgvector (cosine similarity)',
      searchLayerWhy: 'Vectors live in the same Postgres database as your data — no separate vector service to manage.',
      auth: 'Supabase Auth (built-in)',
      costEstimate: '$0 – $30/mo (Supabase free + embedding API costs ~$0.0001/1K tokens)',
      complexity: 'medium',
      alternatives: ['Pinecone + Vercel AI SDK', 'Weaviate Cloud', 'Qdrant Cloud'],
      caveat: 'pgvector performance degrades above ~500K vectors on free tier — consider Pinecone for larger scale.',
    }, 'ai-app', a);
  }

  if (a.aiType === 'chatbot' && a.dataSource !== 'general') {
    return enrich({
      headline: 'RAG pipeline: Supabase pgvector + Groq',
      database: 'Supabase (pgvector extension)',
      databaseWhy: 'Stores your document embeddings for retrieval. Row Level Security protects per-user data.',
      backend: 'Vercel serverless functions + Groq API (or Anthropic)',
      backendWhy: 'Groq provides fast inference. Vercel functions orchestrate: embed query → retrieve context → generate answer.',
      frontend: 'Next.js on Vercel (AI SDK for streaming)',
      frontendWhy: 'Vercel AI SDK streams chat responses token-by-token for a smooth UX.',
      searchLayer: 'pgvector (RAG retrieval)',
      searchLayerWhy: 'Retrieval-augmented generation: query embeddings find relevant documents, then LLM generates an answer using that context.',
      auth: 'Supabase Auth',
      costEstimate: '$0 – $50/mo (Groq free tier: generous limits. Supabase free tier for DB)',
      complexity: 'high',
      alternatives: ['Pinecone + LangChain + OpenAI', 'Weaviate + LlamaIndex', 'Firebase + Vertex AI'],
      caveat: 'RAG quality depends heavily on chunking strategy — bad document splitting = bad answers. Budget time for chunk tuning.',
    }, 'ai-app', a);
  }

  if (a.aiType === 'chatbot' && a.dataSource === 'general') {
    return enrich({
      headline: 'Groq free tier (stateless chatbot)',
      database: 'None — stateless (or Upstash Redis for session memory)',
      databaseWhy: 'General-knowledge chatbots don\'t need a database. Use Upstash Redis if you want conversation history.',
      backend: 'Vercel serverless functions + Groq API',
      backendWhy: 'Groq offers fast LLM inference with a generous free tier. Vercel functions handle API key security.',
      frontend: 'Next.js on Vercel (AI SDK for streaming)',
      frontendWhy: 'Vercel AI SDK provides useChat() hook for streaming responses with minimal code.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: null,
      costEstimate: '$0/mo (Groq free tier + Vercel free tier)',
      complexity: 'low',
      alternatives: ['OpenAI API + Vercel', 'Anthropic Claude API', 'Google Gemini API'],
      caveat: 'Groq free tier has rate limits (30 RPM on some models) — not suitable for production with many concurrent users.',
    }, 'ai-app', a);
  }

  // aiType === 'generate'
  return enrich({
    headline: 'Groq + Vercel (content generation)',
    database: 'Supabase (optional — for storing generated content)',
    databaseWhy: 'Store prompts and generated outputs if you need history. Skip if stateless generation is enough.',
    backend: 'Vercel serverless functions + Groq API',
    backendWhy: 'Groq\'s fast inference generates content quickly. Vercel functions keep your API key server-side.',
    frontend: 'Next.js on Vercel',
    frontendWhy: 'AI SDK streams generated content. React renders markdown or formatted output.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: a.budget === 'free' ? null : 'Clerk or Supabase Auth',
    costEstimate: '$0/mo (Groq free tier + Vercel free tier)',
    complexity: 'low',
    alternatives: ['OpenAI API', 'Anthropic Claude', 'Replicate (for image generation)'],
    caveat: 'AI-generated content needs human review — add moderation or at minimum a disclaimer to your UI.',
  }, 'ai-app', a);
}

function decideInternalTool(a: Record<string, string>): StackRec {
  if (a.users === 'nontechnical' && a.displays !== 'analytics') {
    return enrich({
      headline: 'Retool (no-code internal tool)',
      database: 'Existing database or Retool Database (built-in PostgreSQL)',
      databaseWhy: 'Retool connects directly to your existing DB. If starting fresh, Retool Database is a hosted Postgres.',
      backend: 'Retool (no-code — drag-and-drop)',
      backendWhy: 'Non-technical users can build and modify tools without writing code. Retool handles API integrations.',
      frontend: 'Retool (built-in UI components)',
      frontendWhy: 'Pre-built table, form, chart, and workflow components. No frontend code needed.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Retool (built-in SSO, RBAC)',
      costEstimate: '$0 – $10/user/mo (free tier: 5 users. Team: $10/user/mo)',
      complexity: 'low',
      alternatives: ['AppSmith (open source)', 'Budibase', 'Tooljet'],
      caveat: 'Retool locks you into their platform — if you outgrow it, you\'ll rebuild from scratch in custom code.',
    }, 'internal-tool', a);
  }

  if (a.displays === 'analytics') {
    return enrich({
      headline: 'Supabase + Tremor (analytics dashboard)',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'SQL is ideal for analytics queries — GROUP BY, window functions, aggregations all in Postgres.',
      backend: 'Supabase (auto-generated REST API + SQL functions)',
      backendWhy: 'Postgres functions handle complex analytics queries. PostgREST exposes them as API endpoints.',
      frontend: 'Next.js + Tremor on Vercel',
      frontendWhy: 'Tremor provides production-ready chart and dashboard components for React. Tailwind-based styling.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Supabase Auth (Row Level Security for team access)',
      costEstimate: '$0 – $25/mo (Supabase free tier + Vercel free tier)',
      complexity: 'medium',
      alternatives: ['Metabase (self-hosted)', 'Retool', 'Grafana'],
      caveat: 'Analytics queries on large tables can be slow — create materialized views or summary tables for dashboards.',
    }, 'internal-tool', a);
  }

  // Default internal tool
  return enrich({
    headline: 'Supabase + Next.js admin panel',
    database: 'Supabase (PostgreSQL)',
    databaseWhy: 'Postgres handles CRUD, workflows, and data integrity. Row Level Security controls team access.',
    backend: 'Supabase (auto-generated REST API)',
    backendWhy: 'PostgREST auto-generates CRUD endpoints. Supabase Edge Functions handle custom logic.',
    frontend: 'Next.js on Vercel',
    frontendWhy: 'Server components for fast initial load. Client components for interactive data tables and forms.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: 'Supabase Auth (email + team invites)',
    costEstimate: '$0 – $25/mo (Supabase free tier + Vercel free tier)',
    complexity: 'medium',
    alternatives: ['Retool', 'AppSmith', 'Refine (open source admin framework)'],
    caveat: 'Custom admin panels take longer to build than no-code tools — evaluate if Retool is fast enough first.',
  }, 'internal-tool', a);
}

function decideMobile(a: Record<string, string>): StackRec {
  if (a.offline === 'yes') {
    if (a.framework === 'flutter') {
      return enrich({
        headline: 'Supabase + Isar (Flutter offline)',
        database: 'Supabase (PostgreSQL) + Isar (local Flutter DB)',
        databaseWhy: 'Supabase is the remote source of truth. Isar provides fast local storage with offline-first sync.',
        backend: 'Supabase (auto-generated REST API + Realtime sync)',
        backendWhy: 'Supabase handles remote storage and auth. Sync logic runs in the Flutter app using Supabase listeners.',
        frontend: 'Flutter',
        frontendWhy: 'Flutter + Isar gives you a native-feeling offline-first app on both iOS and Android.',
        searchLayer: null,
        searchLayerWhy: null,
        auth: 'Supabase Auth (email, OAuth, phone)',
        costEstimate: '$0 – $25/mo (Supabase free tier)',
        complexity: 'high',
        alternatives: ['Firebase + Hive', 'Realm (MongoDB)', 'WatermelonDB'],
        caveat: 'Offline sync conflict resolution is complex — define a clear "last write wins" or merge strategy upfront.',
      }, 'mobile', a);
    }

    return enrich({
      headline: 'Firebase offline persistence',
      database: 'Firebase Firestore (with offline persistence enabled)',
      databaseWhy: 'Firestore has built-in offline persistence — cached reads work without internet, writes queue and sync automatically.',
      backend: 'Firebase (serverless)',
      backendWhy: 'No backend server needed. Firestore SDK handles offline caching, sync, and conflict resolution.',
      frontend: a.framework === 'react-native' ? 'React Native / Expo' : a.framework === 'native' ? 'SwiftUI / Kotlin' : 'React Native / Expo',
      frontendWhy: 'Firebase SDK works natively on all mobile platforms with offline persistence enabled by default.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Firebase Auth',
      costEstimate: '$0 – $25/mo (Spark free tier for small apps)',
      complexity: 'low',
      alternatives: ['Supabase + WatermelonDB', 'Realm (MongoDB)', 'Appwrite'],
      caveat: 'Firestore offline cache has no size limit by default — large datasets will consume device storage. Set cache size limits.',
    }, 'mobile', a);
  }

  if (a.needs === 'realtime' || a.needs === 'all') {
    return enrich({
      headline: 'Firebase (complete BaaS)',
      database: 'Firebase Firestore',
      databaseWhy: 'Firestore provides real-time listeners, offline sync, and auth — everything a mobile app needs in one platform.',
      backend: 'Firebase (Cloud Functions for server logic)',
      backendWhy: 'Cloud Functions handle triggers, notifications, and server-side validation. No server to manage.',
      frontend: a.framework === 'flutter' ? 'Flutter' : a.framework === 'native' ? 'SwiftUI / Kotlin' : 'React Native / Expo',
      frontendWhy: 'Firebase SDKs are mature on all mobile platforms with real-time, auth, and storage built in.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Firebase Auth (email, phone, Google, Apple)',
      costEstimate: '$0 – $25/mo (Spark free tier, then Blaze pay-as-you-go)',
      complexity: 'low',
      alternatives: ['Supabase', 'Appwrite', 'AWS Amplify'],
      caveat: 'Firebase vendor lock-in is real — migrating away means rewriting auth, database, and storage integrations.',
    }, 'mobile', a);
  }

  // Default mobile
  return enrich({
    headline: 'Supabase + mobile framework',
    database: 'Supabase (PostgreSQL)',
    databaseWhy: 'Full relational database with Row Level Security, auth, and storage — covers most mobile backend needs.',
    backend: 'Supabase (auto-generated REST API + Edge Functions)',
    backendWhy: 'PostgREST handles CRUD. Edge Functions handle custom logic like push notifications.',
    frontend: a.framework === 'flutter' ? 'Flutter' : a.framework === 'native' ? 'SwiftUI / Kotlin' : 'React Native / Expo',
    frontendWhy: 'Supabase has official SDKs for Flutter, React Native, Swift, and Kotlin.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: 'Supabase Auth (email, phone, OAuth)',
    costEstimate: '$0 – $25/mo (Supabase free tier)',
    complexity: 'low',
    alternatives: ['Firebase', 'Appwrite', 'PocketBase'],
    caveat: 'Supabase mobile SDKs are newer than Firebase — check that your specific feature (e.g., push notifications) is supported.',
  }, 'mobile', a);
}

function decideSaas(a: Record<string, string>): StackRec {
  if (a.auth === 'sso' || a.auth === 'both') {
    return enrich({
      headline: 'Vercel + Supabase + Clerk (SSO)',
      database: 'Supabase (PostgreSQL)',
      databaseWhy: 'Multi-tenant SaaS needs relational integrity. Supabase Row Level Security isolates tenant data.',
      backend: 'Next.js API routes on Vercel + Supabase',
      backendWhy: 'Vercel serverless functions handle API logic. Supabase handles data and real-time features.',
      frontend: 'Next.js on Vercel',
      frontendWhy: 'Server components for fast page loads. Clerk\'s React components for auth UI.',
      searchLayer: null,
      searchLayerWhy: null,
      auth: 'Clerk (SAML SSO, OIDC, MFA, organization management)',
      costEstimate: '$25 – $100/mo (Clerk Pro: $25/mo for SSO. Supabase Pro: $25/mo. Vercel Pro: $20/mo)',
      complexity: 'high',
      alternatives: ['Auth0 + Vercel + Supabase', 'WorkOS + Next.js', 'Supabase Auth (no SSO on free tier)'],
      caveat: 'Enterprise SSO (SAML) adds complexity and cost — Clerk charges $25/mo+ for SSO. Budget for the auth layer.',
    }, 'saas', a);
  }

  // Default SaaS
  return enrich({
    headline: 'Vercel + Supabase + Auth.js',
    database: 'Supabase (PostgreSQL)',
    databaseWhy: 'Relational data model suits multi-tenant SaaS. Row Level Security with tenant_id provides data isolation.',
    backend: 'Next.js API routes on Vercel + Supabase',
    backendWhy: 'Vercel handles compute. Supabase handles data, auth, and storage. Stripe SDK for billing.',
    frontend: 'Next.js on Vercel',
    frontendWhy: 'Full-stack React with server/client components. Vercel handles deployment, previews, and CDN.',
    searchLayer: null,
    searchLayerWhy: null,
    auth: 'Auth.js (NextAuth) — email, Google, GitHub providers',
    costEstimate: '$0 – $45/mo (Supabase free + Vercel free. Add Stripe when billing is needed)',
    complexity: 'medium',
    alternatives: ['Clerk + Vercel', 'Supabase Auth (built-in)', 'Firebase + Next.js'],
    caveat: 'Auth.js session handling can be tricky with Supabase Row Level Security — sync the Auth.js user ID to Supabase early.',
  }, 'saas', a);
}
