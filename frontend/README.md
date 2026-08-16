# AlphaMind AI — Frontend

Next.js 15 + TypeScript + TailwindCSS frontend for the AlphaMind AI stock intelligence platform.

## Prerequisites

- Node.js 20+
- npm
- Backend API running at `http://localhost:8000` (see project root `docker-compose.yml`)

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

Copy or edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

## Demo Login

- Email: `demo@alphamind.ai`
- Password: `Demo@1234`

(Requires backend seed data.)

## Scripts

| Command       | Description              |
|---------------|--------------------------|
| `npm run dev` | Start dev server         |
| `npm run build` | Production build       |
| `npm run start` | Start production server |
| `npm run lint`  | Run ESLint             |

## Docker

```bash
docker build -t alphamind-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://host.docker.internal:8000/api/v1 alphamind-frontend
```

Or use the root `docker-compose.yml` to run the full stack.

## Features

- **Landing** — Marketing page with CTA to login/register
- **Auth** — Login, register, forgot/reset password (JWT in localStorage)
- **Dashboard** — Portfolio value, P&L, AI mood, heatmap, movers, insights
- **Stocks** — Search, quotes, price charts, fundamentals
- **AI Predict** — Trend prediction with confidence and explainability
- **Technical** — RSI, MACD, Bollinger Bands, indicator cards
- **Sentiment** — Gauges, headlines, timeline
- **Portfolio** — Holdings CRUD, allocation pie, AI advisor
- **Backtest** — Strategy selector, metrics, equity curve
- **Watchlist** — Track symbols with AI alerts
- **AI Chat** — Conversational market assistant
- **Models** — ML model comparison table

## Tech Stack

- Next.js 15 App Router
- TypeScript
- TailwindCSS v3
- Framer Motion
- TanStack React Query
- Recharts
- Zustand (auth store)
- Lucide React

## Project Structure

```
src/
├── app/                 # App Router pages
│   ├── (app)/           # Authenticated shell (sidebar + topbar)
│   ├── login/           # Auth pages
│   └── page.tsx         # Landing
├── components/
│   ├── charts/          # Recharts visualizations
│   ├── dashboard/       # Dashboard widgets
│   ├── layout/          # Sidebar, Topbar
│   └── ui/              # Button, Card, Input, etc.
├── lib/                 # API client, auth helpers, utils
├── providers/           # React Query, Auth providers
├── stores/              # Zustand stores
└── types/               # Shared TypeScript types
```
