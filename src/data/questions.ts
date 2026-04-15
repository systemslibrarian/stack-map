import type { Question } from './types';

export const COMMON_QUESTIONS: Question[] = [
  {
    id: 'teamSize',
    label: 'What is your team size?',
    hint: 'Solo developers and enterprises need different defaults.',
    opts: [
      { v: 'solo', l: 'Solo developer' },
      { v: 'small', l: 'Small team (2 – 10 people)' },
      { v: 'enterprise', l: 'Enterprise / large team' },
    ],
  },
  {
    id: 'budget',
    label: 'What is your infrastructure budget?',
    opts: [
      { v: 'free', l: 'Free tier only — $0 matters' },
      { v: 'low', l: 'Low budget — under $50/mo' },
      { v: 'flexible', l: 'Flexible — performance over cost' },
    ],
  },
  {
    id: 'experience',
    label: 'What is your experience level?',
    hint: 'Affects how opinionated the recommendation will be.',
    opts: [
      { v: 'beginner', l: 'Beginner — learning as I go' },
      { v: 'intermediate', l: 'Intermediate — shipped a few projects' },
      { v: 'advanced', l: 'Advanced — production experience' },
    ],
  },
  {
    id: 'lockIn',
    label: 'How much vendor lock-in can you tolerate?',
    hint: 'Managed services are faster but harder to migrate away from.',
    opts: [
      { v: 'low', l: 'Low — I want to own my stack' },
      { v: 'medium', l: 'Medium — managed is fine if I can migrate' },
      { v: 'high', l: 'High — I just want it to work' },
    ],
  },
];

export const SCENARIOS: { id: string; name: string; desc: string; icon: string }[] = [
  { id: 'search-web', name: 'Searchable web app', desc: 'Users search, filter, or browse structured data', icon: '🔍' },
  { id: 'realtime', name: 'Real-time app', desc: 'Live updates, collaboration, or dashboards', icon: '⚡' },
  { id: 'ai-app', name: 'AI-powered app', desc: 'Semantic search, chatbot, or content generation', icon: '🤖' },
  { id: 'internal-tool', name: 'Internal tool', desc: 'Admin panel, dashboard, or back-office app', icon: '🔧' },
  { id: 'mobile', name: 'Mobile app', desc: 'iOS, Android, or cross-platform with a backend', icon: '📱' },
  { id: 'saas', name: 'SaaS product', desc: 'Multi-tenant app with auth, billing, and APIs', icon: '🏗️' },
];

export const QUESTIONS: Record<string, Question[]> = {
  'search-web': [
    {
      id: 'dataType',
      label: 'What kind of data are users searching?',
      hint: 'This determines whether you need a relational or document database.',
      opts: [
        { v: 'structured', l: 'Structured rows (products, listings, records)' },
        { v: 'document', l: 'Documents or nested objects (articles, profiles, logs)' },
      ],
    },
    {
      id: 'searchType',
      label: 'What kind of search do users need?',
      opts: [
        { v: 'filter', l: 'Filters only (dropdowns, checkboxes, ranges)' },
        { v: 'fulltext', l: 'Full-text keyword search' },
        { v: 'fuzzy', l: 'Fuzzy / typo-tolerant search' },
        { v: 'semantic', l: 'Semantic / meaning-based search (AI)' },
      ],
    },
    {
      id: 'size',
      label: 'How large is the dataset?',
      opts: [
        { v: 'small', l: 'Under 10,000 records' },
        { v: 'medium', l: '10,000 – 500,000 records' },
        { v: 'large', l: 'Over 500,000 records' },
      ],
    },
    {
      id: 'auth',
      label: 'Do users need to log in?',
      opts: [
        { v: 'yes', l: 'Yes — users have accounts' },
        { v: 'no', l: 'No — public access only' },
      ],
    },
  ],
  'realtime': [
    {
      id: 'rtType',
      label: 'What kind of real-time feature?',
      opts: [
        { v: 'collab', l: 'Collaborative editing (docs, whiteboards)' },
        { v: 'dashboard', l: 'Live dashboard or feed' },
        { v: 'chat', l: 'Chat or messaging' },
        { v: 'notifications', l: 'Push notifications or alerts' },
      ],
    },
    {
      id: 'scale',
      label: 'How many concurrent users?',
      opts: [
        { v: 'small', l: 'Under 100' },
        { v: 'medium', l: '100 – 10,000' },
        { v: 'large', l: 'Over 10,000' },
      ],
    },
    {
      id: 'persistence',
      label: 'Do messages or events need to be stored?',
      opts: [
        { v: 'yes', l: 'Yes — full history is important' },
        { v: 'no', l: 'No — ephemeral is fine' },
      ],
    },
    {
      id: 'platform',
      label: 'What platforms are you targeting?',
      opts: [
        { v: 'web', l: 'Web only' },
        { v: 'mobile', l: 'Mobile (iOS/Android)' },
        { v: 'both', l: 'Web and mobile' },
      ],
    },
  ],
  'ai-app': [
    {
      id: 'aiType',
      label: 'What does the AI feature do?',
      opts: [
        { v: 'search', l: 'Semantic search over my own data' },
        { v: 'recommend', l: 'Recommendations based on content similarity' },
        { v: 'chatbot', l: 'Chatbot or Q&A assistant' },
        { v: 'generate', l: 'Content generation (text, images, code)' },
      ],
    },
    {
      id: 'dataSource',
      label: 'Where does the AI\'s knowledge come from?',
      opts: [
        { v: 'own', l: 'My own documents or database' },
        { v: 'general', l: 'General knowledge (no custom data)' },
        { v: 'both', l: 'Both — general knowledge plus my data' },
      ],
    },
    {
      id: 'volume',
      label: 'How much data needs to be embedded?',
      hint: 'This affects whether you need a dedicated vector database.',
      opts: [
        { v: 'small', l: 'Under 10,000 documents' },
        { v: 'medium', l: '10,000 – 100,000 documents' },
        { v: 'large', l: 'Over 100,000 documents' },
      ],
    },
    {
      id: 'budget',
      label: 'What\'s the budget for AI inference?',
      opts: [
        { v: 'free', l: 'Free tier only' },
        { v: 'low', l: 'Under $50/month' },
        { v: 'flexible', l: 'Flexible — performance matters more' },
      ],
    },
  ],
  'internal-tool': [
    {
      id: 'users',
      label: 'Who will use this tool?',
      opts: [
        { v: 'developers', l: 'Developers or technical staff' },
        { v: 'nontechnical', l: 'Non-technical team members' },
        { v: 'mixed', l: 'Both technical and non-technical' },
      ],
    },
    {
      id: 'displays',
      label: 'What does the tool primarily display?',
      opts: [
        { v: 'crud', l: 'Data tables with create/edit/delete' },
        { v: 'analytics', l: 'Charts, metrics, and analytics' },
        { v: 'workflow', l: 'Forms and approval workflows' },
        { v: 'mixed', l: 'A mix of everything above' },
      ],
    },
    {
      id: 'dataSource',
      label: 'Where does the data live?',
      opts: [
        { v: 'new', l: 'New database — starting fresh' },
        { v: 'existing', l: 'Existing database or API' },
        { v: 'spreadsheet', l: 'Currently in spreadsheets' },
      ],
    },
    {
      id: 'timeline',
      label: 'How fast do you need this built?',
      opts: [
        { v: 'days', l: 'Days — need it this week' },
        { v: 'weeks', l: 'A few weeks is fine' },
        { v: 'no-rush', l: 'No rush — build it right' },
      ],
    },
  ],
  'mobile': [
    {
      id: 'framework',
      label: 'What mobile framework are you using?',
      opts: [
        { v: 'react-native', l: 'React Native / Expo' },
        { v: 'flutter', l: 'Flutter' },
        { v: 'native', l: 'Native (Swift / Kotlin)' },
        { v: 'undecided', l: 'Haven\'t decided yet' },
      ],
    },
    {
      id: 'offline',
      label: 'Does the app need to work offline?',
      opts: [
        { v: 'yes', l: 'Yes — offline-first is important' },
        { v: 'no', l: 'No — always online is fine' },
      ],
    },
    {
      id: 'needs',
      label: 'What backend features do you need most?',
      opts: [
        { v: 'auth', l: 'Authentication and user profiles' },
        { v: 'realtime', l: 'Real-time sync between devices' },
        { v: 'storage', l: 'File/image uploads and storage' },
        { v: 'all', l: 'All of the above' },
      ],
    },
    {
      id: 'scale',
      label: 'Expected number of users?',
      opts: [
        { v: 'small', l: 'Under 1,000' },
        { v: 'medium', l: '1,000 – 100,000' },
        { v: 'large', l: 'Over 100,000' },
      ],
    },
  ],
  'saas': [
    {
      id: 'auth',
      label: 'What authentication do you need?',
      opts: [
        { v: 'email', l: 'Email/password and social login' },
        { v: 'sso', l: 'Enterprise SSO (SAML/OIDC)' },
        { v: 'both', l: 'Both — self-serve and enterprise' },
      ],
    },
    {
      id: 'billing',
      label: 'Do you need subscription billing?',
      opts: [
        { v: 'yes', l: 'Yes — Stripe or similar' },
        { v: 'later', l: 'Not yet, but eventually' },
        { v: 'no', l: 'No — it\'s free or one-time payment' },
      ],
    },
    {
      id: 'multiTenant',
      label: 'How should tenant data be isolated?',
      hint: 'This affects database architecture.',
      opts: [
        { v: 'row', l: 'Row-level (shared database, tenant_id column)' },
        { v: 'schema', l: 'Schema-per-tenant' },
        { v: 'db', l: 'Database-per-tenant' },
        { v: 'unsure', l: 'Not sure yet' },
      ],
    },
    {
      id: 'scale',
      label: 'How many tenants in the first year?',
      opts: [
        { v: 'small', l: 'Under 100' },
        { v: 'medium', l: '100 – 5,000' },
        { v: 'large', l: 'Over 5,000' },
      ],
    },
  ],
};
