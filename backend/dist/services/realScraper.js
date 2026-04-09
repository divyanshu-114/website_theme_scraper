"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateFallbackTokens = generateFallbackTokens;
exports.scrapeWebsite = scrapeWebsite;
const puppeteer_1 = __importDefault(require("puppeteer"));
let browser = null;
async function getBrowser() {
    if (browser)
        return browser;
    try {
        browser = await puppeteer_1.default.launch({
            executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-blink-features=AutomationControlled',
            ],
            timeout: 15000,
        });
        console.log('✅ Browser launched');
        return browser;
    }
    catch (error) {
        console.error('❌ Browser launch failed:', error.message);
        throw new Error('Could not launch browser');
    }
}
/** Generate reasonable fallback tokens when live scraping is unavailable */
function generateFallbackTokens() {
    return {
        colors: {
            primary: '#0969da',
            secondary: '#6b7280',
            accent: '#3b82f6',
            neutral: '#f3f4f6',
            dark: '#111827',
            error: '#ef4444',
        },
        typography: {
            headingFont: 'Inter',
            bodyFont: 'Inter',
            baseSize: '16px',
            baseSizeValue: 16,
        },
        spacing: {
            unit: 4,
            scale: [0, 4, 8, 12, 16, 24, 32, 48, 64],
        },
    };
}
/** Lightweight fallback: fetch raw HTML with axios and extract hex colors */
async function lightweightScrape(url) {
    try {
        // Dynamic import to avoid issues if axios not available
        const axios = (await Promise.resolve().then(() => __importStar(require('axios')))).default;
        const response = await axios.get(url, {
            timeout: 8000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                Accept: 'text/html,application/xhtml+xml',
            },
            maxRedirects: 5,
        });
        const html = response.data;
        // Extract hex colors from CSS in HTML
        const hexRegex = /#([0-9A-Fa-f]{6})\b/g;
        const colorCounts = {};
        let match;
        while ((match = hexRegex.exec(html)) !== null) {
            const hex = `#${match[1].toUpperCase()}`;
            if (!isBoringColor(hex)) {
                colorCounts[hex] = (colorCounts[hex] || 0) + 1;
            }
        }
        // Sort by frequency
        const sortedColors = Object.entries(colorCounts)
            .sort(([, a], [, b]) => b - a)
            .map(([hex]) => hex);
        // Extract font names
        const fontRegex = /font-family:\s*['"]?([A-Za-z\s]+)['"]?/gi;
        const fonts = [];
        while ((match = fontRegex.exec(html)) !== null) {
            const font = match[1].trim().replace(/['"]/g, '');
            if (font && font.length > 2 && !fonts.includes(font)) {
                fonts.push(font);
            }
        }
        return {
            colors: {
                primary: sortedColors[0] || '#0969da',
                secondary: sortedColors[1] || '#6b7280',
                accent: sortedColors[2] || '#3b82f6',
                neutral: sortedColors[3] || '#f3f4f6',
                dark: sortedColors[4] || '#111827',
                error: sortedColors[5] || '#ef4444',
            },
            typography: {
                headingFont: fonts[0] || 'Inter',
                bodyFont: fonts[1] || fonts[0] || 'Inter',
                baseSize: '16px',
                baseSizeValue: 16,
            },
            spacing: {
                unit: 4,
                scale: [0, 4, 8, 12, 16, 24, 32, 48, 64],
            },
        };
    }
    catch {
        return null;
    }
}
function isBoringColor(hex) {
    if (!hex || hex.length < 7)
        return true;
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);
    // Filter near-black and near-white
    if (r < 30 && g < 30 && b < 30)
        return true;
    if (r > 230 && g > 230 && b > 230)
        return true;
    // Filter near-gray
    const diff = Math.max(r, g, b) - Math.min(r, g, b);
    if (diff < 25)
        return true;
    return false;
}
function rgbaToHex(rgba) {
    const match = rgba.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match)
        return '';
    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
async function scrapeWebsite(url) {
    let page = null;
    try {
        const browserInstance = await getBrowser();
        page = await browserInstance.newPage();
        // Stealth settings
        await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });
        page.setDefaultTimeout(20000);
        page.setDefaultNavigationTimeout(20000);
        console.log(`📄 Loading: ${url}`);
        try {
            await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
        }
        catch (navError) {
            // Try with domcontentloaded fallback
            try {
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 12000 });
            }
            catch {
                throw navError;
            }
        }
        // Extract CSS data + image URLs
        const cssData = await page.evaluate(() => {
            const colorSet = new Set();
            const fonts = new Set();
            const spacings = new Set();
            const imageUrls = [];
            const rgbaToHexInPage = (rgba) => {
                const match = rgba.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
                if (!match)
                    return '';
                const r = parseInt(match[1]);
                const g = parseInt(match[2]);
                const b = parseInt(match[3]);
                return ('#' +
                    [r, g, b]
                        .map((x) => x.toString(16).padStart(2, '0'))
                        .join('')
                        .toUpperCase());
            };
            const isBoringInPage = (hex) => {
                if (!hex || hex.length < 7)
                    return true;
                const r = parseInt(hex.substring(1, 3), 16);
                const g = parseInt(hex.substring(3, 5), 16);
                const b = parseInt(hex.substring(5, 7), 16);
                if (r < 30 && g < 30 && b < 30)
                    return true;
                if (r > 230 && g > 230 && b > 230)
                    return true;
                const diff = Math.max(r, g, b) - Math.min(r, g, b);
                return diff < 25;
            };
            const isNotTransparent = (c) => c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent';
            const elements = document.querySelectorAll('*');
            for (let i = 0; i < Math.min(elements.length, 500); i++) {
                const el = elements[i];
                try {
                    const style = window.getComputedStyle(el);
                    [style.backgroundColor, style.color, style.borderColor].forEach((c) => {
                        if (isNotTransparent(c)) {
                            const hex = rgbaToHexInPage(c);
                            if (hex && !isBoringInPage(hex))
                                colorSet.add(hex);
                        }
                    });
                    const fontFamily = style.fontFamily;
                    if (fontFamily)
                        fonts.add(fontFamily.split(',')[0].replace(/['"]/g, '').trim());
                    const padding = parseInt(style.paddingLeft) || 0;
                    const margin = parseInt(style.marginLeft) || 0;
                    if (padding > 0 && padding < 200)
                        spacings.add(padding);
                    if (margin > 0 && margin < 200)
                        spacings.add(margin);
                }
                catch {
                    // skip
                }
            }
            // Also scan stylesheets
            try {
                for (let s = 0; s < document.styleSheets.length; s++) {
                    const sheet = document.styleSheets[s];
                    try {
                        const rules = sheet.cssRules || [];
                        for (let r = 0; r < rules.length; r++) {
                            const rule = rules[r];
                            if (rule.style) {
                                ['color', 'backgroundColor', 'borderColor', 'fill', 'stroke'].forEach((prop) => {
                                    const val = rule.style[prop];
                                    if (val) {
                                        const hex = rgbaToHexInPage(val);
                                        if (hex && !isBoringInPage(hex))
                                            colorSet.add(hex);
                                    }
                                });
                            }
                        }
                    }
                    catch {
                        // CORS-restricted stylesheet
                    }
                }
            }
            catch {
                // skip
            }
            // Collect logo/hero image URLs for color extraction
            const logoSelectors = [
                'header img',
                'nav img',
                '[class*="logo"] img',
                '[id*="logo"] img',
                '.brand img',
            ];
            for (const sel of logoSelectors) {
                const img = document.querySelector(sel);
                if (img?.src) {
                    imageUrls.push(img.src);
                    break;
                }
            }
            const heroSelectors = [
                '[class*="hero"] img',
                '[class*="banner"] img',
                'section:first-of-type img',
                '.cover img',
            ];
            for (const sel of heroSelectors) {
                const img = document.querySelector(sel);
                if (img?.src && !imageUrls.includes(img.src)) {
                    imageUrls.push(img.src);
                    break;
                }
            }
            // og:image
            const ogImg = document.querySelector('meta[property="og:image"]');
            if (ogImg?.content)
                imageUrls.push(ogImg.content);
            return {
                colors: Array.from(colorSet).slice(0, 60),
                fonts: Array.from(fonts).filter((f) => f && f.length > 1).slice(0, 5),
                spacings: Array.from(spacings)
                    .sort((a, b) => a - b)
                    .slice(0, 10),
                imageUrls: imageUrls.filter(Boolean).slice(0, 3),
            };
        });
        await page.close();
        page = null;
        // Try node-vibrant on extracted images for additional color signals
        let vibrantColors = [];
        if (cssData.imageUrls.length > 0) {
            try {
                const Vibrant = require('node-vibrant');
                for (const imgUrl of cssData.imageUrls) {
                    try {
                        const palette = await Vibrant.from(imgUrl).getPalette();
                        if (palette.Vibrant?.hex)
                            vibrantColors.push(palette.Vibrant.hex.toUpperCase());
                        if (palette.DarkVibrant?.hex)
                            vibrantColors.push(palette.DarkVibrant.hex.toUpperCase());
                        if (palette.LightVibrant?.hex)
                            vibrantColors.push(palette.LightVibrant.hex.toUpperCase());
                        if (palette.Muted?.hex)
                            vibrantColors.push(palette.Muted.hex.toUpperCase());
                        break; // just first image
                    }
                    catch {
                        // skip this image
                    }
                }
            }
            catch {
                // node-vibrant unavailable
            }
        }
        // Merge vibrant colors with CSS colors (vibrant first = higher priority)
        const allColors = [...new Set([...vibrantColors, ...cssData.colors])];
        // Assign colors to token roles
        const headingFont = cssData.fonts[0] || 'Inter';
        const bodyFont = cssData.fonts[1] || cssData.fonts[0] || 'Inter';
        const spacingArray = cssData.spacings.length > 0 ? cssData.spacings : [0, 4, 8, 12, 16, 24, 32, 48];
        return {
            colors: {
                primary: allColors[0] || '#0969da',
                secondary: allColors[1] || '#6b7280',
                accent: allColors[2] || '#3b82f6',
                neutral: allColors[3] || '#f3f4f6',
                dark: allColors[4] || '#111827',
                error: allColors[5] || '#ef4444',
            },
            typography: {
                headingFont,
                bodyFont,
                baseSize: '16px',
                baseSizeValue: 16,
            },
            spacing: {
                unit: Math.min(...spacingArray.filter((x) => x > 0)) || 4,
                scale: spacingArray,
            },
        };
    }
    catch (error) {
        if (page) {
            try {
                await page.close();
            }
            catch { /* ignore */ }
        }
        console.error('❌ Puppeteer scraping failed:', error.message);
        // Try lightweight fallback
        console.log('⚡ Trying lightweight fallback scrape...');
        const fallback = await lightweightScrape(url);
        if (fallback) {
            console.log('✅ Lightweight fallback succeeded');
            return fallback;
        }
        throw error;
    }
}
// Cleanup on process exit
process.on('exit', async () => {
    if (browser) {
        try {
            await browser.close();
        }
        catch { /* ignore */ }
    }
});
process.on('SIGINT', async () => {
    if (browser) {
        try {
            await browser.close();
        }
        catch { /* ignore */ }
    }
    process.exit(0);
});
//# sourceMappingURL=realScraper.js.map