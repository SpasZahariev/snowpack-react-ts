import { FlowStep } from '../components/Flow/Flow';

export interface Slide {
  /** Path under images/projects/, without the width suffix and extension */
  image: string;
  caption: string;
  /** What the screenshot shows, if the caption does not say enough */
  alt?: string;
}

export interface Project {
  name: string;
  tagline: string;
  summary: string;
  technologies: string[];
  source: string;
  slides: Slide[];
}

export interface FeaturedProject extends Project {
  /** The engineering decision worth talking about */
  detail: string;
  flow: FlowStep[];
  /** The part of the source that backs up `detail` */
  code: { url: string; label: string };
  relatedPost?: { slug: string; label: string };
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    name: 'Yearly Spend',
    tagline: 'LLM-assisted personal finance',
    summary:
      'Turns raw CSV exports from Neon, Revolut and Swisscard into one picture of my spending, converted to CHF and categorised by an LLM.',
    detail:
      'The chat model can query the data but never change it. Its SQL must parse as a SELECT, pass a second check for disguised writes, and run on a read-only connection.',
    flow: [
      { label: 'csv', note: 'three bank formats' },
      { label: 'ingest', note: 'CHF rates, LLM categories' },
      { label: 'duckdb', note: 'one local file' },
      { label: 'chat', note: 'read-only SQL, live charts' },
    ],
    code: {
      url: 'https://github.com/SpasZahariev/yearly-spend/blob/main/core/src/chat.rs',
      label: 'SQL guard',
    },
    technologies: [
      'Rust',
      'Axum',
      'DuckDB',
      'React',
      'TypeScript',
      'Recharts',
      'Ollama / Gemini',
    ],
    source: 'https://github.com/SpasZahariev/yearly-spend',
    relatedPost: {
      slug: 'llm-read-only-sql',
      label: 'Case study',
    },
    slides: [
      {
        image: 'yearly-spend/dashboard',
        caption: 'Yearly money flow',
        alt: 'Dashboard with income, spend and moved totals above a Sankey chart of money flowing from accounts to categories',
      },
      {
        image: 'yearly-spend/chat',
        caption: 'Asking about a selection',
        alt: 'The dashboard beside a chat panel, with a note being pinned to one of the figures',
      },
      {
        image: 'yearly-spend/dashboard-month',
        caption: 'Monthly view',
        alt: 'The same dashboard for a single month, with suggested questions in the chat panel',
      },
      {
        image: 'yearly-spend/transactions',
        caption: 'Transactions table',
        alt: 'Table of transactions with an editable category and transfer checkbox on each row',
      },
      {
        image: 'yearly-spend/dashboard-ai',
        caption: 'Dashboard set by the AI',
        alt: 'Dashboard cards outlined in pink after the chat filled them, with the SQL it ran in the side panel',
      },
    ],
  },
  {
    name: 'RagPull',
    tagline: 'RAG platform & AI chat',
    summary:
      'Upload documents, ask questions, and get answers that cite the exact chunks they came from. It can run entirely offline on local models.',
    detail:
      'Search is cosine similarity in plain SQL, so PostgreSQL is the queue, the app database and the vector store. The cost is a scan of all your chunks per question: fine for personal documents, not for millions.',
    flow: [
      { label: 'upload', note: 'PDF, CSV or TXT' },
      { label: 'queue', note: 'jobs in PostgreSQL' },
      { label: 'embed', note: 'vectors, via Ollama' },
      { label: 'cite', note: 'answer with its sources' },
    ],
    code: {
      url: 'https://github.com/SpasZahariev/rag-pulled/blob/main/server/src/lib/rag/search.ts',
      label: 'Search query',
    },
    technologies: [
      'TypeScript',
      'Hono API',
      'PostgreSQL',
      'Drizzle ORM',
      'Ollama',
      'React',
      'Docker',
    ],
    source: 'https://github.com/SpasZahariev/rag-pulled',
    relatedPost: {
      slug: 'hybrid-search-for-rag',
      label: 'Related: hybrid search',
    },
    slides: [
      {
        image: 'rag-pulled/chat-answer',
        caption: 'Answer with cited sources',
        alt: 'A chat answer listing document contents, followed by the source chunks it used and their match percentages',
      },
      {
        image: 'rag-pulled/upload-page',
        caption: 'Upload with job progress',
        alt: 'Upload page with a drop area, the accepted files and the state of the processing job',
      },
      {
        image: 'rag-pulled/home-page',
        caption: 'Home page',
        alt: 'Home page with cards for uploading data and for chatting with it',
      },
    ],
  },
  {
    name: 'Habit Slot',
    tagline: 'Addictive habit tracker',
    summary:
      'An offline Android habit tracker where finished habits earn coins, and coins buy spins on a three-reel slot machine.',
    detail:
      'The slot engine, coin ledger and streak rules are pure Rust functions, tested apart from the UI. A pity rule guarantees a win after eight losses in a row.',
    flow: [
      { label: 'habit', note: 'tick it off today' },
      { label: 'coin', note: 'plus streak bonuses' },
      { label: 'spin', note: 'bet 1 to 3 coins' },
      { label: 'reward', note: 'one you chose' },
    ],
    code: {
      url: 'https://github.com/SpasZahariev/habit-slot/blob/main/src/slot/mod.rs',
      label: 'Slot engine and tests',
    },
    technologies: ['Rust', 'Dioxus', 'SQLite', 'Tailwind CSS', 'Android'],
    source: 'https://github.com/SpasZahariev/habit-slot',
    slides: [
      {
        image: 'habit-slot/slot-machine-page',
        caption: 'Slot machine',
        alt: 'Phone showing a three by three slot machine, beside a list of its rules',
      },
      {
        image: 'habit-slot/home-page',
        caption: 'Home screen',
        alt: 'Phone showing the main menu with slot machine, rewards and habits buttons',
      },
      {
        image: 'habit-slot/habit-details',
        caption: 'Habit details',
        alt: 'Phone showing streak figures and a calendar heatmap for one habit',
      },
      {
        image: 'habit-slot/three-remaining-pages',
        caption: 'Habits, new habit and rewards',
        alt: 'Three phones showing the habit list, the new habit form and the rewards list',
      },
    ],
  },
];

export const MORE_PROJECTS: Project[] = [
  {
    name: 'NQME',
    tagline: 'Shared music player',
    summary:
      'A playlist for a room full of people. Join with a 4-digit code, add songs from YouTube, and likes reorder the queue live over Socket.IO.',
    technologies: ['Python Flask', 'GraphQL', 'Socket.IO', 'React', 'AWS'],
    source: 'https://github.com/SpasZahariev/nqme-react',
    slides: [
      { image: 'nqme/nqme-homepage', caption: 'Home page' },
      { image: 'nqme/room-with-songs', caption: 'The host plays the queue' },
      { image: 'nqme/many-users', caption: 'A guest adds and likes songs' },
    ],
  },
  {
    name: 'Book Beats',
    tagline: 'AI generated playlists',
    summary:
      'Describe a mood and get a real playlist in your own Spotify account. Signs in with OAuth 2.0 and keeps tokens in secure storage on the phone.',
    technologies: ['Flutter', 'Dart', 'Spotify Web API', 'OAuth 2.0'],
    source: 'https://github.com/SpasZahariev/book-beats-mobile',
    slides: [
      { image: 'book-beats/book-beats', caption: 'Describe the vibe' },
      {
        image: 'book-beats/generated-playlist',
        caption: 'The playlist in Spotify',
      },
    ],
  },
  {
    name: 'Scrum Dashboard',
    tagline: 'Serverless project management',
    summary:
      'Managers create projects and assign people to them. Has Developer, Manager and Admin roles, email verification and in-app email, with no servers to run.',
    technologies: ['AWS Lambda', 'DynamoDB', 'Cognito', 'Angular', 'SendGrid'],
    source: 'https://github.com/SpasZahariev/CAD-SpasZahariev',
    slides: [
      { image: 'cloud-app-dev/project-dashboard', caption: 'Dashboard' },
      { image: 'cloud-app-dev/user-info', caption: 'User details' },
      { image: 'cloud-app-dev/compose-email', caption: 'Composing an email' },
      { image: 'cloud-app-dev/login-screen', caption: 'Login' },
    ],
  },
  {
    name: 'Digital Doily',
    tagline: 'Symmetrical drawing app',
    summary:
      'A desktop painting app that mirrors each stroke across up to 360 sectors. "Crazy Colours" changes the brush every 50ms from its own thread.',
    technologies: ['Java', 'Swing and AWT'],
    source: 'https://github.com/SpasZahariev/Digital-Doily',
    slides: [
      { image: 'doily/circle', caption: 'Crazy Colours' },
      { image: 'doily/many-zones', caption: 'Drawing across sectors' },
      { image: 'doily/reflection', caption: 'Reflected strokes' },
    ],
  },
];
