"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractColorsFromImages = extractColorsFromImages;
exports.extractColorsFromCSS = extractColorsFromCSS;
const node_vibrant_1 = __importDefault(require("node-vibrant"));
function sanitizeColorToHex(colorStr) {
    if (colorStr.startsWith('#'))
        return colorStr;
    const match = colorStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match)
        return colorStr;
    return "#" + match.slice(1, 4).map((x) => parseInt(x).toString(16).padStart(2, '0')).join('');
}
async function extractColorsFromImages(imageUrls) {
    try {
        for (const imageUrl of imageUrls) {
            try {
                console.log(`🖼️  Analyzing image: ${imageUrl.substring(0, 50)}...`);
                const palette = await node_vibrant_1.default.from(imageUrl).getPalette();
                const primary = palette.Vibrant?.hex || palette.Muted?.hex || '#ff6b6b';
                const secondary = palette.DarkVibrant?.hex || palette.DarkMuted?.hex || '#4a5568';
                const accent = palette.LightVibrant?.hex || '#ffd93d';
                const neutral = palette.LightMuted?.hex || '#e2e8f0';
                console.log(`✨ Colors extracted from image:`);
                console.log(`   Primary: ${primary}`);
                console.log(`   Secondary: ${secondary}`);
                console.log(`   Accent: ${accent}`);
                console.log(`   Neutral: ${neutral}`);
                return {
                    primary,
                    secondary,
                    accent,
                    neutral,
                };
            }
            catch (err) {
                console.warn(`⚠️  Image analysis failed for: ${imageUrl.substring(0, 50)}...`);
                continue;
            }
        }
        return null;
    }
    catch (error) {
        console.error('🔴 Image extraction error:', error);
        return null;
    }
}
function extractColorsFromCSS(styleMap) {
    const colors = {};
    const colorPattern = /#(?:[0-9a-f]{3}){1,2}|rgba?\([^)]+\)/gi;
    const colorCounts = new Map();
    let totalMatches = 0;
    styleMap.forEach((css) => {
        const matches = css.match(colorPattern);
        if (matches) {
            matches.forEach((color) => {
                totalMatches++;
                // Filter out boring default colors
                const cLower = color.toLowerCase();
                if (!color ||
                    cLower === 'rgba(0, 0, 0, 0)' ||
                    cLower === 'transparent' ||
                    cLower === '#000' || cLower === '#fff' ||
                    cLower === '#000000' || cLower === '#ffffff' ||
                    cLower === 'rgb(0, 0, 0)' || cLower === 'rgb(255, 255, 255)' ||
                    cLower === 'rgba(0, 0, 0, 1)' || cLower === 'rgba(255, 255, 255, 1)') {
                    return;
                }
                const hexColor = sanitizeColorToHex(color);
                const count = colorCounts.get(hexColor) || 0;
                colorCounts.set(hexColor, count + 1);
            });
        }
    });
    console.log(`📊 CSS Color Analysis: ${totalMatches} colors found, ${colorCounts.size} unique (after filtering)`);
    // Get top colors
    const sortedColors = Array.from(colorCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map((entry) => {
        console.log(`   ${entry[0]} (found ${entry[1]} times)`);
        return entry[0];
    });
    if (sortedColors.length > 0)
        colors.primary = sortedColors[0];
    if (sortedColors.length > 1)
        colors.secondary = sortedColors[1];
    if (sortedColors.length > 2)
        colors.accent = sortedColors[2];
    if (sortedColors.length > 3)
        colors.neutral = sortedColors[3];
    console.log(`🎨 Extracted colors from CSS:`, colors);
    return colors;
}
//# sourceMappingURL=analyzer.js.map