interface ScrapedData {
    html: string;
    styles: Map<string, string>;
    images: string[];
    error?: string;
}
export declare function scrapeWebsite(url: string): Promise<ScrapedData>;
export declare function closeBrowser(): Promise<void>;
export {};
//# sourceMappingURL=scraper.d.ts.map