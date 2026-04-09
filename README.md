# STYLESYNC

> **Design token extraction engine** — paste any URL, get an editable design system in seconds.

STYLESYNC scrapes a live website with a headless browser, extracts its visual DNA (colors, typography, spacing), and presents it as an interactive token dashboard. Edit any token, lock the ones you want to keep, and export as CSS variables, a JSON token file, or a Tailwind config.

---

## Features

- **Headless scraping** — Puppeteer extracts computed CSS from every DOM element plus image color palettes via node-vibrant
- **Resilient extraction** — graceful fallback chain: Puppeteer → lightweight HTML parse → default tokens, so the app never hard-crashes on CORS blocks, bot protection, or paywalls
- **Three-tier token state** — extracted (scraped), locked (user-overridden, survive re-scrape), modified (in-session edit)
- **Real-time preview** — all preview components consume CSS custom properties (`--color-primary`, `--font-heading`, etc.); updates propagate in <100 ms with no page reload
- **Locking animations** — padlock morphs on toggle; locked token cards glow with a purple border
- **Version history** — every token edit writes a before/after record to PostgreSQL
- **Export** — CSS `:root` variables, JSON token file, or `tailwind.config.js` extension

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 + TypeScript |
| Build tool | Vite |
| State management | Zustand |
| Styling | CSS custom properties + Tailwind CSS |
| Color picker | react-colorful |
| Icons | lucide-react |
| Backend framework | Express.js + TypeScript |
| Web scraping | Puppeteer |
| Image analysis | node-vibrant |
| ORM | Prisma |
| Database | PostgreSQL (Neon) |

---

## Project Structure

```
stylesync/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # DB schema (4 models)
│   └── src/
│       ├── routes/
│       │   ├── scrape.ts        # POST /api/scrape
│       │   ├── tokens.ts        # Token CRUD + lock
│       │   └── versions.ts      # Version history
│       ├── services/
│       │   └── realScraper.ts   # Puppeteer + vibrant + fallback
│       └── server.ts
└── frontend/
    └── src/
        ├── api/client.ts        # Axios API client
        ├── components/
        │   ├── ColorEditor.tsx       # Per-token color picker + lock
        │   ├── ComponentPreview.tsx  # Live CSS-var-driven preview
        │   └── TypographyEditor.tsx  # Font + size editor + lock
        ├── pages/Dashboard.tsx  # Main layout + error states + skeleton
        ├── store/tokenStore.ts  # Zustand — extracted / locked / modified
        └── App.css              # Design system + animations
```

---

## Database Schema

```prisma
model ScrapedSite {
  id               String        @id @default(cuid())
  url              String
  rawHtml          String?
  timestamp        DateTime      @default(now())
  extractionStatus String        @default("pending")  // processing | completed | fallback
  designTokens     DesignToken[]
}

model DesignToken {
  id             String           @id @default(cuid())
  siteId         String
  colors         Json             // { primary, secondary, accent, neutral, dark, error }
  typography     Json             // { headingFont, bodyFont, baseSize, baseSizeValue }
  spacing        Json             // { unit, scale[] }
  lockedTokens   LockedToken[]
  versionHistory VersionHistory[]
}

model LockedToken {
  id           String   @id @default(cuid())
  tokenId      String   @unique
  lockedFields String[] // e.g. ["colors.primary", "typography.headingFont"]
}

model VersionHistory {
  id          String   @id @default(cuid())
  tokenId     String
  beforeState Json
  afterState  Json
  changeType  String   @default("update")
  changedAt   DateTime @default(now())
}
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- Google Chrome (for Puppeteer — path hardcoded to macOS default; update in `realScraper.ts` if needed)
- PostgreSQL connection string (Neon free tier works)

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL=postgresql://<user>:<password>@<host>/<db>?sslmode=require
PORT=5009
NODE_ENV=development
```

Run migrations and start:

```bash
npx prisma migrate dev --name init
npm run dev
```

Backend runs on `http://localhost:5009`.

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5009/api
```

Start dev server:

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`.

---

## API Reference

### `POST /api/scrape`

Scrapes a URL and persists tokens to the database.

**Request**
```json
{ "url": "https://stripe.com" }
```

**Response**
```json
{
  "success": true,
  "url": "https://stripe.com",
  "tokens": {
    "colors": { "primary": "#635BFF", "secondary": "...", "accent": "...", "neutral": "...", "dark": "...", "error": "..." },
    "typography": { "headingFont": "Inter", "bodyFont": "Inter", "baseSize": "16px", "baseSizeValue": 16 },
    "spacing": { "unit": 4, "scale": [0, 4, 8, 12, 16, 24, 32, 48] }
  },
  "siteId": "cuid...",
  "tokenId": "cuid...",
  "extractedAt": "2026-04-10T...",
  "usedFallback": false,
  "fallbackReason": null
}
```

When live scraping is blocked, `usedFallback: true` and `fallbackReason` describes the cause (`CORS_BLOCKED`, `BOT_BLOCKED`, `TIMEOUT`, `NAVIGATION_FAILED`). Default tokens are returned so the UI stays functional.

### `PUT /api/tokens/:tokenId`

Updates token values. Locked fields are silently skipped.

### `POST /api/tokens/:tokenId/lock`

Adds or removes specific fields from the locked set.

```json
{ "fields": ["colors.primary", "typography.headingFont"], "isLocked": true }
```

### `GET /api/versions/:tokenId`

Returns the full edit history (ordered newest first, capped at 20 entries).

---

## CSS Custom Properties

All UI components consume CSS custom properties so they update instantly when tokens change:

```css
:root {
  --color-primary:   /* extracted from site */;
  --color-secondary: /* extracted from site */;
  --color-accent:    /* extracted from site */;
  --color-neutral:   /* extracted from site */;
  --color-dark:      /* extracted from site */;
  --color-error:     /* extracted from site */;

  --font-heading:    /* extracted from site */;
  --font-body:       /* extracted from site */;
  --font-size-base:  /* extracted from site */;

  --spacing-unit:    /* extracted from site */;
  --spacing-xs:      calc(var(--spacing-unit) * 1);
  --spacing-sm:      calc(var(--spacing-unit) * 2);
  --spacing-md:      calc(var(--spacing-unit) * 4);
  --spacing-lg:      calc(var(--spacing-unit) * 6);
  --spacing-xl:      calc(var(--spacing-unit) * 8);
}
```

The Dashboard injects the live token values as inline CSS variables on the preview container. All child components reference `var(--color-primary)` etc. through CSS classes — no inline styles.

---

## Token States

| State | Meaning | Visual indicator |
|---|---|---|
| **extracted** | Original scraped value, unmodified | Blue badge |
| **modified** | Changed by user in this session | Amber badge |
| **locked** | User-overridden; will not be replaced on re-scrape | Purple badge + border glow |

---

## Scraping Resilience

```
Request received
      │
      ▼
Puppeteer (headless Chrome)
      │ fails? (timeout / bot block / CORS)
      ▼
Lightweight axios fetch → regex-extract hex colors from raw HTML
      │ fails?
      ▼
generateFallbackTokens() — sensible defaults, clearly flagged as simulated
```

The response always includes `usedFallback: true/false` so the frontend can show a contextual notice rather than a hard error.

---

## Deployment

### Frontend → Vercel

```bash
cd frontend && npm run build
# push to GitHub and connect to Vercel, or: vercel --prod
```

Set `VITE_API_URL` in Vercel environment variables.

### Backend → Railway / Render

```bash
cd backend && npm run build
# start command: node dist/server.js
```

Set `DATABASE_URL`, `PORT`, and `NODE_ENV=production` in the service environment.

> **Chrome on server:** Puppeteer requires a Chrome installation. Add `puppeteer` to dependencies and set `executablePath` to `null` to let Puppeteer download its own bundled Chromium, or use `puppeteer-core` with a known path.
