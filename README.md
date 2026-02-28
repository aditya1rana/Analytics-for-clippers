# Clipper Dashboard

A full-stack management dashboard for clippers to submit short-form video links (YouTube Shorts, TikTok, Instagram Reels) and for admins to review, accept/reject, and track aggregate view-count growth over time.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 (App Router), React, Tailwind CSS |
| **Backend** | Next.js API Routes, Zod validation |
| **Database** | PostgreSQL via Prisma ORM |
| **Charts** | Recharts |
| **Cron Jobs** | node-cron (YouTube + TikTok API sync) |

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

```bash
cp .env.example .env
# Edit .env with your database URL and API keys
```

### 3. Set Up Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the clipper portal.  
Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the admin dashboard.

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Clipper submit page
│   ├── dashboard/
│   │   ├── layout.tsx              # Sidebar + topbar
│   │   ├── page.tsx                # Overview with stats
│   │   ├── review/page.tsx         # Admin review queue
│   │   ├── clips/page.tsx          # All clips table
│   │   └── analytics/page.tsx      # View-count charts
│   └── api/
│       ├── clips/route.ts          # GET + POST clips
│       ├── clips/[id]/route.ts     # PATCH (review) + GET single
│       └── analytics/route.ts      # Aggregate stats
├── components/
│   ├── VideoEmbed.tsx              # Universal embed (YT/TT/IG)
│   ├── ClipCard.tsx                # Card with embed + actions
│   ├── StatusBadge.tsx             # Status pill
│   └── ViewChart.tsx               # Recharts area chart
├── cron/
│   ├── viewCountFetcher.ts         # Orchestrator
│   ├── youtube.ts                  # YouTube API client
│   └── tiktok.ts                   # TikTok API client
├── lib/
│   ├── db.ts                       # Prisma singleton
│   └── urlValidator.ts             # URL regex + parser
└── types/
    └── index.ts                    # Shared interfaces
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/clips?status=pending` | List clips (optional filter) |
| `POST` | `/api/clips` | Submit a new clip |
| `PATCH` | `/api/clips/:id` | Accept or reject a clip |
| `GET` | `/api/clips/:id` | Get clip with snapshots |
| `GET` | `/api/analytics` | Aggregate stats + daily chart |

## Cron Job

The view count syncer runs daily at 03:00 UTC:
- **YouTube**: Batches of 50 IDs per request (1 quota unit each)
- **TikTok**: Sequential requests paced at 1 req/sec
