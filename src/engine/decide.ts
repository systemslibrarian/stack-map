import type { StackRec } from '../data/types';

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
    return {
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
    };
  }

  if (a.dataType === 'document' && (a.searchType === 'fuzzy' || a.size === 'large')) {
    return {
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
    };
  }

  if (a.dataType === 'document' && a.auth === 'yes') {
    return {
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
    };
  }

  if (a.dataType === 'document' && a.auth === 'no') {
    return {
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
    };
  }

  if (a.dataType !== 'document' && a.searchType === 'fuzzy' && a.size !== 'small') {
    return {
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
    };
  }

  if (a.dataType !== 'document' && a.searchType === 'fuzzy' && a.size === 'small') {
    return {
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
    };
  }

  if (a.dataType !== 'document' && a.searchType === 'fulltext' && a.size === 'large') {
    return {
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
    };
  }

  if (a.dataType !== 'document' && a.searchType === 'fulltext') {
    return {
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
    };
  }

  // searchType === 'filter' (fallback)
  return {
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
  };
}

function decideRealtime(a: Record<string, string>): StackRec {
  if (a.rtType === 'collab') {
    return {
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
    };
  }

  if (a.rtType === 'dashboard') {
    return {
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
    };
  }

  if (a.scale === 'large') {
    return {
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
    };
  }

  // Default realtime
  return {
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
  };
}

function decideAiApp(a: Record<string, string>): StackRec {
  if (a.aiType === 'search' || a.aiType === 'recommend') {
    return {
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
    };
  }

  if (a.aiType === 'chatbot' && a.dataSource !== 'general') {
    return {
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
    };
  }

  if (a.aiType === 'chatbot' && a.dataSource === 'general') {
    return {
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
    };
  }

  // aiType === 'generate'
  return {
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
  };
}

function decideInternalTool(a: Record<string, string>): StackRec {
  if (a.users === 'nontechnical' && a.displays !== 'analytics') {
    return {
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
    };
  }

  if (a.displays === 'analytics') {
    return {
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
    };
  }

  // Default internal tool
  return {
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
  };
}

function decideMobile(a: Record<string, string>): StackRec {
  if (a.offline === 'yes') {
    if (a.framework === 'flutter') {
      return {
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
      };
    }

    return {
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
    };
  }

  if (a.needs === 'realtime' || a.needs === 'all') {
    return {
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
    };
  }

  // Default mobile
  return {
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
  };
}

function decideSaas(a: Record<string, string>): StackRec {
  if (a.auth === 'sso' || a.auth === 'both') {
    return {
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
    };
  }

  // Default SaaS
  return {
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
  };
}
