"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTypographyFromCSS = extractTypographyFromCSS;
exports.extractSpacingFromCSS = extractSpacingFromCSS;
exports.generateTokens = generateTokens;
function extractTypographyFromCSS(styleMap) {
    const fontFamilies = new Map();
    const fontSizes = new Map();
    styleMap.forEach((css) => {
        // Extract font-family
        const fontMatch = css.match(/font-family:\s*([^;]+);/);
        if (fontMatch) {
            const font = fontMatch[1].replace(/'/g, '').split(',')[0].trim();
            fontFamilies.set(font, (fontFamilies.get(font) || 0) + 1);
        }
        // Extract font-size
        const sizeMatch = css.match(/font-size:\s*([0-9.]+)(px|em|rem);/);
        if (sizeMatch) {
            fontSizes.set(sizeMatch[1] + sizeMatch[2], (fontSizes.get(sizeMatch[1] + sizeMatch[2]) || 0) + 1);
        }
    });
    const topFonts = Array.from(fontFamilies.entries())
        .filter(([font]) => {
        const lower = font.toLowerCase();
        // ignore pure generic family names to extract actually implemented fonts
        return !['sans-serif', 'serif', 'monospace', 'system-ui', 'ui-sans-serif', 'ui-serif', 'inherit', 'initial', 'unset'].includes(lower);
    })
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2);
    const topSizes = Array.from(fontSizes.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 1);
    return {
        headingFont: topFonts[0]?.[0] || 'Inter',
        bodyFont: topFonts[1]?.[0] || 'Poppins',
        baseSize: topSizes[0]?.[0] || '16px',
        baseSizeValue: parseInt(topSizes[0]?.[0] || '16'),
    };
}
function extractSpacingFromCSS(styleMap) {
    const spacingValues = new Map();
    styleMap.forEach((css) => {
        // Extract padding and margin values
        const spacingMatches = css.match(/(?:padding|margin):\s*([0-9.]+)px/g);
        if (spacingMatches) {
            spacingMatches.forEach((match) => {
                const value = parseInt(match.match(/[0-9]+/)[0]);
                if (value > 0 && value <= 64) {
                    spacingValues.set(value, (spacingValues.get(value) || 0) + 1);
                }
            });
        }
    });
    // Find the base unit (usually 4, 8, or 16)
    const baseUnits = [4, 8, 16];
    let bestUnit = 4;
    for (const unit of baseUnits) {
        const multiples = Array.from(spacingValues.entries())
            .filter(([val]) => val % unit === 0)
            .reduce((sum, [, count]) => sum + count, 0);
        if (multiples > Array.from(spacingValues.entries()).reduce((sum, [, count]) => sum + count, 0) * 0.5) {
            bestUnit = unit;
            break;
        }
    }
    const scale = [0, 1, 2, 3, 4, 8, 12, 16, 24, 32];
    return {
        unit: bestUnit,
        scale: scale.map((s) => s * bestUnit),
    };
}
function generateTokens(colors, typography, spacing) {
    return {
        colors: {
            primary: colors.primary || '#1a1a1a',
            secondary: colors.secondary || '#666666',
            accent: colors.accent || '#ff6b6b',
            neutral: colors.neutral || '#f0f0f0',
        },
        typography: {
            headingFont: typography.headingFont || 'Inter',
            bodyFont: typography.bodyFont || 'Poppins',
            baseSize: typography.baseSize || '16px',
            baseSizeValue: typography.baseSizeValue || 16,
        },
        spacing: {
            unit: spacing.unit || 4,
            scale: spacing.scale || [0, 4, 8, 12, 16, 24, 32, 48, 64],
        },
    };
}
//# sourceMappingURL=tokenExtractor.js.map