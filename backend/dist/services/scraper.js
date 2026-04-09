"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeWebsite = scrapeWebsite;
exports.closeBrowser = closeBrowser;
const puppeteer_1 = __importDefault(require("puppeteer"));
let browser = null;
async function getBrowser() {
    if (!browser) {
        browser = await puppeteer_1.default.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
    }
    return browser;
}
async function scrapeWebsite(url) {
    try {
        // Validate URL
        new URL(url);
        const browserInstance = await getBrowser();
        const page = await browserInstance.newPage();
        // Set viewport and user agent
        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
        console.log(`\n🔍 Scraping: ${url}`);
        // Navigate with timeout - let stylesheets load!
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 20000,
        });
        console.log('✅ Page loaded');
        // Extract HTML
        const html = await page.content();
        // Extract all CSS styles from computed styles
        const styles = await page.evaluate(() => {
            // @ts-ignore - Running in browser context
            const styleMap = {};
            // @ts-ignore
            const elements = document.querySelectorAll('*');
            elements.forEach((el, idx) => {
                try {
                    const computed = window.getComputedStyle(el);
                    const key = `element_${idx}_${el.tagName.toLowerCase()}`;
                    // Get important style properties
                    const styleStr = [
                        `color:${computed.color}`,
                        `backgroundColor:${computed.backgroundColor}`,
                        `borderColor:${computed.borderColor}`,
                        `fill:${computed.fill}`,
                        `stroke:${computed.stroke}`,
                    ].join(';');
                    styleMap[key] = styleStr;
                }
                catch (e) {
                    // Skip if element is hidden or problematic
                }
            });
            return styleMap;
        });
        console.log(`📊 Extracted ${Object.keys(styles).length} style entries`);
        // Extract images
        const images = await page.evaluate(() => {
            const imgs = [];
            document.querySelectorAll('img').forEach((img) => {
                if (img.src && (img.src.startsWith('http') || img.src.startsWith('data'))) {
                    imgs.push(img.src);
                }
            });
            return imgs.slice(0, 20); // Limit to 20 images
        });
        console.log(`🖼️  Found ${images.length} images`);
        await page.close();
        // Convert styles object to Map
        const styleMap = new Map(Object.entries(styles).map(([k, v]) => [k, String(v)]));
        return {
            html,
            styles: styleMap,
            images,
        };
    }
    catch (error) {
        console.error(`🔴 Scrape error: ${error.message}`);
        return {
            html: '',
            styles: new Map(),
            images: [],
            error: error.message,
        };
    }
}
async function closeBrowser() {
    if (browser) {
        await browser.close();
        browser = null;
    }
}
//# sourceMappingURL=scraper.js.map