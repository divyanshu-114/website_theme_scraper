# STYLESYNC - Quick Start Guide

## ✅ Project Status: READY TO RUN

Both frontend and backend are fully implemented and running!

## Running the Application

### Terminal 1 - Backend (Port 5001)
```bash
cd /Users/divyanshuraj/Documents/wardrobe/backend
PORT=5001 npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5001
📊 Health check: http://localhost:5001/health
```

### Terminal 2 - Frontend (Port 3000)
```bash
cd /Users/divyanshuraj/Documents/wardrobe/frontend
npm run dev
```

Expected output:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

Then open **http://localhost:3000** in your browser!

## Testing the App

1. **Input a URL** - Try one of these:
   - https://github.com
   - https://stripe.com
   - https://linear.app

2. **Wait for scraping** - The app will extract colors, fonts, and spacing

3. **Edit tokens** - Use the color picker to change colors, fonts, and spacing

4. **Preview** - See components update in real-time

5. **Lock tokens** - Click the lock icon to prevent re-scraping from overwriting

6. **Export** - Download as CSS variables, JSON, or Tailwind config

## API Endpoints (Backend only)

**Health Check:**
```bash
curl http://localhost:5001/health
```

**Scrape a Website:**
```bash
curl -X POST http://localhost:5001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

**Get Tokens:**
```bash
curl http://localhost:5001/api/tokens
```

## Project Structure

```
wardrobe/
├── backend/
│   ├── src/
│   │   ├── services/     # Scraper, Analyzer, TokenExtractor
│   │   ├── routes/       # API endpoints
│   │   └── server.ts     # Express app
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── .env              # Database URL
│
├── frontend/
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Dashboard
│   │   ├── store/        # Zustand state
│   │   ├── api/          # API client
│   │   └── main.tsx      # Entry point
│   └── .env              # API URL
│
└── README.md             # Full documentation
```

## Key Features Implemented

✅ **Web Scraping** - Puppeteer extracts HTML, CSS, and images
✅ **Color Analysis** - Extracts dominant colors from websites
✅ **Typography Detection** - Finds fonts, sizes, and weights
✅ **Spacing Extraction** - Analyzes padding/margin patterns
✅ **Real-time Preview** - Components update instantly (<100ms)
✅ **Token Locking** - Prevent specific fields from being overwritten
✅ **Version History** - Track all token changes
✅ **Export Options** - CSS variables, JSON, Tailwind config
✅ **Beautiful UI** - Professional dashboard with Tailwind CSS
✅ **Type Safety** - Full TypeScript support

## Troubleshooting

**Port already in use?**
```bash
# Use different ports
PORT=5002 npm run dev  # Backend
npm run dev -- --port 3001  # Frontend
```

**Database connection error?**
- Verify `.env` file has correct DATABASE_URL
- Check Neon PostgreSQL is accessible

**Frontend can't reach backend?**
- Make sure backend is running first
- Check VITE_API_URL in frontend/.env matches backend port

## Next Steps for Submission

1. Build for production:
   ```bash
   cd frontend && npm run build
   cd ../backend && npm run build
   ```

2. Deploy to Vercel (frontend) and Railway (backend)

3. Record demo video showing:
   - Scraping a website
   - Extracting tokens
   - Editing colors/typography
   - Locking tokens
   - Exporting tokens
   - Real-time preview updates

4. Take screenshots of 3+ website extractions

5. Submit GitHub repo, deployed links, and demo video

Good luck! 🚀
