# STYLESYNC Backend

Node.js + Express API for design token extraction and management.

## Setup

```bash
npm install
```

## Environment Variables

Create `.env` file:

```
DATABASE_URL=postgresql://neondb_owner:npg_Jvk24QMcLYUj@ep-frosty-sunset-anpizu6x-pooler.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
PORT=5001
NODE_ENV=development
```

## Run Database Migrations

```bash
npx prisma migrate dev
```

## Start Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

## API Endpoints

### Scraping
- `POST /api/scrape` - Scrape a website and extract tokens
- `GET /api/scrape/:siteId` - Get scraping result

### Tokens
- `GET /api/tokens` - Get all tokens
- `GET /api/tokens/:tokenId` - Get specific token
- `PUT /api/tokens/:tokenId` - Update token
- `POST /api/tokens/:tokenId/lock` - Lock/unlock token fields

### Versions
- `GET /api/versions/:tokenId` - Get version history
- `GET /api/versions/:tokenId/:versionId` - Get specific version

## Project Structure

```
src/
├── services/
│   ├── scraper.ts        # Puppeteer web scraping
│   ├── analyzer.ts       # Color extraction
│   └── tokenExtractor.ts # Token generation
├── routes/
│   ├── scrape.ts        # Scraping endpoints
│   ├── tokens.ts        # Token CRUD
│   └── versions.ts      # Version history
└── server.ts            # Main Express app
```
