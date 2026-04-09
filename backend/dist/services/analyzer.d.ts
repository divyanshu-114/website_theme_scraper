interface ColorPalette {
    primary: string;
    secondary: string;
    accent: string;
    neutral: string;
}
export declare function extractColorsFromImages(imageUrls: string[]): Promise<ColorPalette | null>;
export declare function extractColorsFromCSS(styleMap: Map<string, string>): Partial<ColorPalette>;
export {};
//# sourceMappingURL=analyzer.d.ts.map