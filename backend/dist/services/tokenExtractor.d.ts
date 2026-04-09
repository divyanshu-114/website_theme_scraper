export interface DesignTokens {
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        neutral: string;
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
}
export declare function extractTypographyFromCSS(styleMap: Map<string, string>): Partial<DesignTokens['typography']>;
export declare function extractSpacingFromCSS(styleMap: Map<string, string>): Partial<DesignTokens['spacing']>;
export declare function generateTokens(colors: any, typography: any, spacing: any): DesignTokens;
//# sourceMappingURL=tokenExtractor.d.ts.map