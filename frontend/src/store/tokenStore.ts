import { create } from 'zustand';

export interface DesignTokens {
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
}

export type ErrorType =
  | 'CORS_BLOCKED'
  | 'BOT_BLOCKED'
  | 'TIMEOUT'
  | 'NAVIGATION_FAILED'
  | 'INVALID_URL'
  | 'SCRAPING_FAILED'
  | null;

interface TokenState {
  tokenId: string | null;
  siteId: string | null;
  url: string | null;

  /** Current tokens (user may have modified these) */
  tokens: DesignTokens | null;

  /** Original scraped tokens — never mutated, used as "extracted" reference */
  extractedTokens: DesignTokens | null;

  /** Fields locked by user (overridden, won't be replaced on re-scrape) */
  lockedFields: string[];

  versionHistory: any[];
  loading: boolean;
  error: string | null;
  errorType: ErrorType;

  /** Was fallback (simulated) analysis used because live scraping was blocked? */
  usedFallback: boolean;

  setTokens: (
    tokens: DesignTokens,
    tokenId: string,
    siteId: string,
    url: string,
    usedFallback?: boolean
  ) => void;
  updateColors: (colors: Partial<DesignTokens['colors']>) => void;
  updateTypography: (typography: Partial<DesignTokens['typography']>) => void;
  updateSpacing: (spacing: Partial<DesignTokens['spacing']>) => void;
  toggleLock: (field: string) => void;
  setLockedFields: (fields: string[]) => void;
  setVersionHistory: (history: any[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null, errorType?: ErrorType) => void;
  reset: () => void;
}

export const useTokenStore = create<TokenState>((set) => ({
  tokenId: null,
  siteId: null,
  url: null,
  tokens: null,
  extractedTokens: null,
  lockedFields: [],
  versionHistory: [],
  loading: false,
  error: null,
  errorType: null,
  usedFallback: false,

  setTokens: (tokens, tokenId, siteId, url, usedFallback = false) =>
    set({
      tokens,
      extractedTokens: JSON.parse(JSON.stringify(tokens)), // deep copy
      tokenId,
      siteId,
      url,
      usedFallback,
      error: null,
      errorType: null,
    }),

  updateColors: (colors) =>
    set((state) => ({
      tokens: state.tokens
        ? { ...state.tokens, colors: { ...state.tokens.colors, ...colors } }
        : null,
    })),

  updateTypography: (typography) =>
    set((state) => ({
      tokens: state.tokens
        ? { ...state.tokens, typography: { ...state.tokens.typography, ...typography } }
        : null,
    })),

  updateSpacing: (spacing) =>
    set((state) => ({
      tokens: state.tokens
        ? { ...state.tokens, spacing: { ...state.tokens.spacing, ...spacing } }
        : null,
    })),

  toggleLock: (field) =>
    set((state) => ({
      lockedFields: state.lockedFields.includes(field)
        ? state.lockedFields.filter((f) => f !== field)
        : [...state.lockedFields, field],
    })),

  setLockedFields: (fields) => set({ lockedFields: fields }),

  setVersionHistory: (history) => set({ versionHistory: history }),

  setLoading: (loading) => set({ loading }),

  setError: (error, errorType = null) => set({ error, errorType }),

  reset: () =>
    set({
      tokenId: null,
      siteId: null,
      url: null,
      tokens: null,
      extractedTokens: null,
      lockedFields: [],
      versionHistory: [],
      error: null,
      errorType: null,
      usedFallback: false,
    }),
}));
