"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const realScraper_1 = require("../services/realScraper");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
router.post('/', async (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required', errorType: 'INVALID_URL' });
    }
    try {
        new URL(url);
    }
    catch {
        return res.status(400).json({
            error: 'Invalid URL. Include https:// (e.g., https://example.com)',
            errorType: 'INVALID_URL',
        });
    }
    console.log(`🔍 Scraping: ${url}`);
    // Create site record in DB
    let scrapedSite = null;
    try {
        scrapedSite = await prisma.scrapedSite.create({
            data: { url, extractionStatus: 'processing' },
        });
    }
    catch (dbErr) {
        console.warn('⚠️  DB record creation failed (continuing):', dbErr.message);
    }
    let tokens;
    let usedFallback = false;
    let fallbackReason = null;
    try {
        tokens = await (0, realScraper_1.scrapeWebsite)(url);
    }
    catch (scrapeErr) {
        console.warn('⚠️  Live scraping failed, applying fallback tokens:', scrapeErr.message);
        tokens = (0, realScraper_1.generateFallbackTokens)();
        usedFallback = true;
        fallbackReason = classifyError(scrapeErr);
    }
    let tokenId = `token-${Date.now()}`;
    let siteId = scrapedSite?.id || `site-${Date.now()}`;
    // Persist tokens to DB
    if (scrapedSite) {
        try {
            const designToken = await prisma.designToken.create({
                data: {
                    siteId: scrapedSite.id,
                    colors: tokens.colors,
                    typography: tokens.typography,
                    spacing: tokens.spacing,
                },
            });
            tokenId = designToken.id;
            await prisma.scrapedSite.update({
                where: { id: scrapedSite.id },
                data: { extractionStatus: usedFallback ? 'fallback' : 'completed' },
            });
        }
        catch (dbErr) {
            console.warn('⚠️  Failed to persist tokens to DB:', dbErr.message);
        }
    }
    console.log(`✅ Extraction complete (fallback=${usedFallback}):`, tokens.colors);
    return res.json({
        success: true,
        url,
        tokens,
        siteId,
        tokenId,
        extractedAt: new Date().toISOString(),
        usedFallback,
        fallbackReason,
    });
});
function classifyError(error) {
    const msg = (error.message || '').toLowerCase();
    if (msg.includes('timeout') || msg.includes('timed out')) {
        return { type: 'TIMEOUT', message: 'Site took too long to respond' };
    }
    if (msg.includes('net::err') || msg.includes('navigation failed') || msg.includes('could not reach')) {
        return { type: 'NAVIGATION_FAILED', message: 'Could not reach this URL' };
    }
    if (msg.includes('403') || msg.includes('bot') || msg.includes('blocked') || msg.includes('captcha')) {
        return { type: 'BOT_BLOCKED', message: 'Site blocks automated access' };
    }
    if (msg.includes('cors')) {
        return { type: 'CORS_BLOCKED', message: 'Site blocks cross-origin requests' };
    }
    return { type: 'SCRAPING_FAILED', message: error.message || 'Unknown error' };
}
exports.default = router;
//# sourceMappingURL=scrape.js.map