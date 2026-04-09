# STYLESYNC Frontend

React + TypeScript + Tailwind CSS web application for design token extraction and management.

## Setup

```bash
npm install
```

## Environment Variables

Create `.env` file:

```
VITE_API_URL=http://localhost:5001/api
```

For production, update this to your deployed backend URL.

## Development

```bash
npm run dev
```

Server runs on `http://localhost:3000`

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── URLInput.tsx          # URL input form
│   ├── ColorEditor.tsx       # Color picker & editor
│   ├── TypographyEditor.tsx  # Typography settings
│   └── ComponentPreview.tsx  # Live component preview
├── pages/
│   └── Dashboard.tsx         # Main dashboard page
├── store/
│   └── tokenStore.ts         # Zustand state management
├── api/
│   └── client.ts             # API client
├── App.tsx                   # Root component
├── main.tsx                  # Entry point
└── index.css                 # Tailwind styles
```

## Features

- ✅ URL scraping and token extraction
- ✅ Real-time color picker
- ✅ Typography editor
- ✅ Spacing visualizer
- ✅ Live component preview grid
- ✅ Token locking
- ✅ Export as CSS/JSON/Tailwind config
