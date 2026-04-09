/** Generate reasonable fallback tokens when live scraping is unavailable */
export declare function generateFallbackTokens(): {
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        neutral: string;
        dark: string;
        error: string;
    };
    typography: {
        headingFont: string;
        bodyFont: string;
        baseSize: string;
        baseSizeValue: number;
    };
    spacing: {
        unit: number;
        scale: number[];
    };
};
export declare function scrapeWebsite(url: string): Promise<{
    colors: {
        primary: any;
        secondary: any;
        accent: any;
        neutral: any;
        dark: any;
        error: any;
    };
    typography: {
        headingFont: any;
        bodyFont: any;
        baseSize: string;
        baseSizeValue: number;
    };
    spacing: {
        unit: number;
        scale: any;
    };
}>;
//# sourceMappingURL=realScraper.d.ts.map