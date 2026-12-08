# OmniChat AI

A modern, full-stack AI chat application powered by **FreeLLMAPI / OmniRoute** — a unified gateway to 100+ AI models including Claude, GPT-4, Llama, and more.

![OmniChat AI](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

## Features

- **🤖 100+ Models via FreeLLMAPI** — Auto-routing (`auto`, `auto:smart`, `auto:fast`, `auto:cheap`, `auto:reliable`) or direct model selection
- **⚡ Streaming Responses** — Real-time token streaming with SSE
- **💾 Conversation History** — Persisted to Vercel KV (Redis) with localStorage fallback
- **🎨 Dark/Light/System Theme** — Beautiful Tailwind CSS design with system preference detection
- **📊 Usage Dashboard** — Real-time token usage, request counts, and free-tier pool monitoring
- **📱 Fully Responsive** — Mobile-first design with collapsible sidebar
- **🔒 Secure** — API keys stay server-side in Vercel Functions
- **⌨️ Keyboard Shortcuts** — Enter to send, Shift+Enter for new line
- **🔄 Regenerate & Stop** — Full control over generations

## Quick Start

### Prerequisites

- Node.js 18+
- FreeLLMAPI account (get key at [freellmapi.ai](https://freellmapi.ai))
- Vercel account (for deployment)

### Local Development

```bash
# Clone the repository
git clone https://github.com/gouravop291/omnichat-ai.git
cd omnichat-ai

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local
# Edit .env.local with your FreeLLMAPI credentials

# Start development server (runs frontend + API via Vercel CLI)
npm run dev
```

Open http://localhost:3000

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `FREE_LLM_API_KEY` | Yes | Your FreeLLMAPI unified key |
| `FREE_LLM_BASE_URL` | Yes | API base URL (default: `https://api.freellmapi.ai/v1`) |
| `DEFAULT_MODEL` | No | Default model selection (default: `auto`) |
| `KV_REST_API_URL` | No* | Vercel KV URL (auto-set when KV added) |
| `KV_REST_API_TOKEN` | No* | Vercel KV token (auto-set when KV added) |

*Required for conversation persistence in production. Falls back to localStorage if not configured.

## Project Structure

```
omnichat-ai/
├── api/                      # Vercel Serverless Functions
│   ├── chat.ts              # POST /api/chat - Streaming chat completions
│   ├── models.ts            # GET /api/models - Model listing with cache
│   ├── usage.ts             # GET /api/usage - Usage & free-tier stats
│   └── conversations.ts     # CRUD /api/conversations - Conversation persistence
├── frontend/                # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/      # Layout, Sidebar, ChatArea, Message, ModelSelector, UsagePanel, WelcomeScreen, ThemeToggle
│   │   ├── hooks/           # useChat (streaming, abort, regenerate)
│   │   ├── services/        # api.ts (frontend API client)
│   │   ├── stores/          # chatStore.ts (Zustand + persist)
│   │   ├── types/           # TypeScript interfaces
│   │   ├── styles/          # Global styles + Tailwind components
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── vercel.json              # Vercel configuration (rewrites, headers, functions)
├── .env.example             # Environment variables template
├── package.json             # Root workspace config
└── README.md
```

## API Endpoints

### Frontend → Vercel Functions (Secure Proxy)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/chat` | POST | Streaming chat completions |
| `/api/models` | GET | Available models (`?available=true`) |
| `/api/usage` | GET | Usage stats (`?endpoint=usage` or `?endpoint=free-tier`) |
| `/api/conversations` | GET/POST | List/Create conversations |
| `/api/conversations/:id` | GET/PUT/DELETE | Single conversation ops |

### FreeLLMAPI Upstream (Server-side Only)

All requests proxy through Vercel Functions — **API keys never touch the client**.

## Deployment

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/gouravop291/omnichat-ai)

### Manual Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

Then configure environment variables in **Vercel Dashboard → Settings → Environment Variables**:
- `FREE_LLM_API_KEY`
- `FREE_LLM_BASE_URL`
- `DEFAULT_MODEL` (optional)

Add **Vercel KV** storage for conversation persistence:
1. Go to **Storage** tab in Vercel Dashboard
2. Create new **KV Database**
3. Connect to your project — env vars auto-injected

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, CSS Variables |
| State | Zustand (with localStorage persist) |
| Streaming | Fetch + ReadableStream (SSE) |
| Markdown | react-markdown + rehype-highlight + remark-gfm |
| Icons | lucide-react |
| Backend | Vercel Serverless Functions (TypeScript) |
| Storage | Vercel KV (Redis) |
| Deployment | Vercel (monorepo) |
| AI Gateway | FreeLLMAPI / OmniRoute |

## Auto-Routing Strategies

| Strategy | Description |
|----------|-------------|
| `auto` | Balanced routing |
| `auto:smart` | Best quality/cost balance |
| `auto:fast` | Lowest latency |
| `auto:cheap` | Lowest cost |
| `auto:reliable` | Highest uptime |

Response headers include `X-Routed-Via` (model used) and `X-Fallback-Attempts` (routing retries).

## Scripts

```bash
# Development
npm run dev          # Start Vercel dev server (frontend + API)

# Build
npm run build        # Production build (frontend)

# Preview
npm run preview      # Preview production build locally

# Lint
npm run lint         # ESLint check
```

## License

MIT License — feel free to use for personal or commercial projects.

## Credits

- [FreeLLMAPI](https://freellmapi.ai) — Unified AI gateway
- [OmniRoute](https://github.com/freellmapi/omniroute) — Smart routing engine
- [Vercel](https://vercel.com) — Deployment platform
- [Tailwind CSS](https://tailwindcss.com) — Styling
- [Lucide](https://lucide.dev) — Icons