"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockScrapedData = void 0;
exports.getMockData = getMockData;
// Mock scraper for testing purposes
exports.mockScrapedData = {
    github: {
        html: '<html><head><style>body{font-family:Poppins;color:#1f2937}</style></head><body></body></html>',
        styles: new Map([
            ['body', 'font-family: Poppins; color: #1f2937;'],
            ['h1', 'font-size: 32px; font-weight: 700;'],
            ['button', 'background-color: #238636; padding: 8px 16px;'],
            ['input', 'border: 1px solid #d0d7de; padding: 6px 12px;'],
        ]),
        images: [
            'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
        ],
    },
    stripe: {
        html: '<html><head><style>body{font-family:Inter;color:#000}</style></head><body></body></html>',
        styles: new Map([
            ['body', 'font-family: Inter; color: #000;'],
            ['h1', 'font-size: 48px; font-weight: 700;'],
            ['button', 'background-color: #0066cc; padding: 12px 24px;'],
            ['card', 'background-color: #f7f8fa; border-radius: 8px;'],
        ]),
        images: [
            'https://stripe.com/img/v3/home/social.png',
        ],
    },
};
function getMockData(url) {
    if (url.includes('github'))
        return exports.mockScrapedData.github;
    if (url.includes('stripe'))
        return exports.mockScrapedData.stripe;
    // Default mock data
    return {
        html: '<html><body>Test</body></html>',
        styles: new Map([
            ['body', 'font-family: Inter; color: #1a1a1a;'],
            ['h1', 'font-size: 32px;'],
        ]),
        images: [],
    };
}
//# sourceMappingURL=mockScraper.js.map