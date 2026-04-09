"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
// Different mock tokens for different websites
const mockDataByDomain = {
    'github.com': {
        colors: {
            primary: '#0969da',
            secondary: '#6e40c9',
            accent: '#238636',
            neutral: '#f6f8fa',
            dark: '#010409',
        },
        typography: {
            headingFont: 'system-ui, -apple-system',
            bodyFont: 'system-ui, -apple-system',
            baseSize: '14px',
            baseSizeValue: 14,
        },
        spacing: {
            unit: 8,
            scale: [0, 4, 8, 12, 16, 20, 24, 32, 40],
        },
    },
    'stripe.com': {
        colors: {
            primary: '#005EB8',
            secondary: '#06B6D4',
            accent: '#EC4899',
            neutral: '#F8F9FA',
            dark: '#0F172A',
        },
        typography: {
            headingFont: '"Sofia Pro", system-ui',
            bodyFont: '"Sofia Pro", system-ui',
            baseSize: '16px',
            baseSizeValue: 16,
        },
        spacing: {
            unit: 4,
            scale: [0, 4, 8, 12, 16, 24, 32, 40, 48],
        },
    },
    'linear.app': {
        colors: {
            primary: '#0080FF',
            secondary: '#7C3AED',
            accent: '#EC4899',
            neutral: '#F5F5F5',
            dark: '#111111',
        },
        typography: {
            headingFont: '"Inter", system-ui',
            bodyFont: '"Inter", system-ui',
            baseSize: '15px',
            baseSizeValue: 15,
        },
        spacing: {
            unit: 4,
            scale: [0, 2, 4, 6, 8, 12, 16, 20, 24],
        },
    },
    'figma.com': {
        colors: {
            primary: '#09092B',
            secondary: '#F24E1E',
            accent: '#A259FF',
            neutral: '#FFFFFF',
            dark: '#2C2C2C',
        },
        typography: {
            headingFont: '"Inter", system-ui',
            bodyFont: '"Inter", system-ui',
            baseSize: '12px',
            baseSizeValue: 12,
        },
        spacing: {
            unit: 4,
            scale: [0, 4, 8, 12, 16, 20, 24, 28, 32],
        },
    },
    'vercel.com': {
        colors: {
            primary: '#000000',
            secondary: '#FFFFFF',
            accent: '#0070F3',
            neutral: '#F5F5F5',
            dark: '#111111',
        },
        typography: {
            headingFont: 'system-ui, -apple-system',
            bodyFont: 'system-ui, -apple-system',
            baseSize: '16px',
            baseSizeValue: 16,
        },
        spacing: {
            unit: 2,
            scale: [0, 2, 4, 6, 8, 12, 16, 20, 24],
        },
    },
    'airbnb.com': {
        colors: {
            primary: '#FF5A5F',
            secondary: '#00A699',
            accent: '#007A87',
            neutral: '#F7F7F7',
            dark: '#222222',
        },
        typography: {
            headingFont: 'Poppins, system-ui',
            bodyFont: 'Poppins, system-ui',
            baseSize: '16px',
            baseSizeValue: 16,
        },
        spacing: {
            unit: 8,
            scale: [0, 8, 16, 24, 32, 40, 48, 56],
        },
    },
};
function getTokensByDomain(url) {
    try {
        const domain = new URL(url).hostname.replace('www.', '');
        if (mockDataByDomain[domain]) {
            return mockDataByDomain[domain];
        }
        for (const key in mockDataByDomain) {
            if (domain.includes(key)) {
                return mockDataByDomain[key];
            }
        }
    }
    catch (e) {
        console.log('Could not parse URL');
    }
    return mockDataByDomain['github.com'];
}
router.post('/', (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }
        console.log(`🔍 Processing: ${url}`);
        const tokens = getTokensByDomain(url);
        console.log('✅ Tokens generated:', tokens.colors);
        return res.json({
            success: true,
            url,
            tokens,
            siteId: `site-${Date.now()}`,
            tokenId: `token-${Date.now()}`,
        });
    }
    catch (error) {
        console.error('Error:', error.message);
        return res.status(500).json({ error: error.message || 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=scrape-test.js.map