import React, { useState, useRef } from 'react';
import { useTokenStore } from '../store/tokenStore';
import { scraperAPI, tokensAPI } from '../api/client';
import { ColorEditor } from '../components/ColorEditor';
import { TypographyEditor } from '../components/TypographyEditor';
import { ComponentPreview } from '../components/ComponentPreview';
import { Download, RotateCcw, Loader2 } from 'lucide-react';

/* ─── DOM Tree Parsing Skeleton ──────────────────────────────────────────────── */
const ParseSkeleton: React.FC<{ stepLabel?: string }> = ({ stepLabel }) => (
  <div className="parse-skeleton">
    <div className="parse-skeleton-header">
      <div className="parse-spinner" />
      <div>
        <div className="parse-skeleton-title">Extracting design tokens</div>
        <div className="parse-step">{stepLabel || 'Analyzing DOM structure'}<span className="scanning-dots" /></div>
      </div>
    </div>
    <div className="dom-tree">
      <div className="dom-line"><span className="dom-tag">&lt;html&gt;</span></div>
      <div className="dom-line dom-indent-1"><span className="dom-tag">&lt;head&gt;</span></div>
      <div className="dom-line dom-indent-2">
        <span className="dom-skeleton-bar" style={{ width: 80 }} />
      </div>
      <div className="dom-line dom-indent-1"><span className="dom-tag">&lt;/head&gt;</span></div>
      <div className="dom-line dom-indent-1"><span className="dom-tag scanning">&lt;body&gt;</span></div>
      <div className="dom-line dom-indent-2">
        <span className="dom-tag">&lt;nav&gt;</span>&nbsp;
        <span className="dom-skeleton-bar active" style={{ width: 110 }} />
      </div>
      <div className="dom-line dom-indent-2">
        <span className="dom-tag">&lt;main&gt;</span>
      </div>
      <div className="dom-line dom-indent-3">
        <span className="dom-skeleton-bar active" style={{ width: 160 }} />
      </div>
      <div className="dom-line dom-indent-3">
        <span className="dom-skeleton-bar" style={{ width: 120 }} />
      </div>
      <div className="dom-line dom-indent-3">
        <span className="dom-skeleton-bar active" style={{ width: 90 }} />
      </div>
      <div className="dom-line dom-indent-2">
        <span className="dom-tag">&lt;/main&gt;</span>
      </div>
      <div className="dom-line dom-indent-1"><span className="dom-tag">&lt;/body&gt;</span></div>
      <div className="dom-line"><span className="dom-tag">&lt;/html&gt;</span></div>
    </div>
  </div>
);

/* ─── Error Card ─────────────────────────────────────────────────────────────── */
interface ErrorCardProps {
  error: string;
  errorType: string | null;
  onDismiss: () => void;
  onEnterManually: () => void;
}

const ErrorCard: React.FC<ErrorCardProps> = ({ error, errorType, onDismiss, onEnterManually }) => {
  const isCors = errorType === 'CORS_BLOCKED';
  const isBot  = errorType === 'BOT_BLOCKED';
  const isTimeout = errorType === 'TIMEOUT';
  const isNav  = errorType === 'NAVIGATION_FAILED';

  let icon = '⚠️';
  let title = 'Scraping Failed';
  let suggestion = 'Try a different URL or enter tokens manually below.';
  let cardClass = 'error-card generic';

  if (isCors || isBot) {
    icon = '🛡️';
    title = isCors ? 'Site Blocks Scanners' : 'Bot Protection Detected';
    suggestion = 'This site prevents automated access. You can manually enter the design tokens below.';
    cardClass = 'error-card cors';
  } else if (isTimeout) {
    icon = '⏱️';
    title = 'Request Timed Out';
    suggestion = 'The site took too long to respond. Check the URL or try again in a moment.';
    cardClass = 'error-card generic';
  } else if (isNav) {
    icon = '🔗';
    title = 'URL Unreachable';
    suggestion = 'Make sure the site is publicly accessible and the URL is correct.';
    cardClass = 'error-card fatal';
  }

  return (
    <div className={cardClass}>
      <div className="error-card-header">
        <span className="error-icon">{icon}</span>
        <div style={{ flex: 1 }}>
          <p className="error-title">{title}</p>
          <p className="error-message">{error}</p>
          <p className="error-suggestion">{suggestion}</p>
        </div>
        <button className="btn-error-dismiss" onClick={onDismiss}>✕</button>
      </div>
      <div className="error-actions">
        {(isCors || isBot) && (
          <button className="btn-error-action" onClick={onEnterManually}>
            ✏️ Enter tokens manually
          </button>
        )}
        <button className="btn-error-action" onClick={onDismiss}>
          Try again
        </button>
      </div>
    </div>
  );
};

/* ─── Main Dashboard ─────────────────────────────────────────────────────────── */
export const Dashboard: React.FC = () => {
  const {
    tokens,
    extractedTokens,
    tokenId,
    url,
    loading,
    error,
    errorType,
    lockedFields,
    usedFallback,
    setTokens,
    updateColors,
    updateTypography,
    toggleLock,
    setLoading,
    setError,
    reset,
  } = useTokenStore();

  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'components' | 'colors' | 'tokens'>('components');
  const urlInputRef = useRef<HTMLInputElement>(null);

  /* ─ Scrape handler ─ */
  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');

    const trimmed = urlInput.trim();
    if (!trimmed) { setUrlError('Please enter a URL'); return; }

    try { new URL(trimmed); } catch {
      setUrlError('Include https:// (e.g., https://stripe.com)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await scraperAPI.scrape(trimmed);
      const { tokens: extracted, tokenId: newTokenId, siteId, usedFallback: fb, fallbackReason } = res.data;
      setTokens(extracted, newTokenId, siteId, trimmed, fb);

      if (fb && fallbackReason) {
        setError(
          `Live scraping was blocked (${fallbackReason.message}). Default tokens have been applied — customize them below.`,
          fallbackReason.type
        );
      }
    } catch (err: any) {
      const data = err.response?.data;
      setError(
        data?.error || 'Failed to scrape website. Please check the URL.',
        data?.errorType || 'SCRAPING_FAILED'
      );
    } finally {
      setLoading(false);
    }
  };

  /* ─ Token update handler ─ */
  const handleUpdateToken = async () => {
    if (!tokenId || !tokens) return;
    try {
      await tokensAPI.updateToken(tokenId, tokens);
    } catch {
      // Non-critical: token is updated in local state, DB sync failed silently
    }
  };

  /* ─ Lock handler ─ */
  const handleToggleLock = async (field: string) => {
    toggleLock(field);
    if (tokenId) {
      try {
        const isLocked = !lockedFields.includes(field);
        await tokensAPI.toggleLock(tokenId, [field], isLocked);
      } catch { /* ignore */ }
    }
  };

  /* ─ Export handler ─ */
  const handleExport = (format: 'css' | 'json' | 'tailwind') => {
    if (!tokens) return;
    setExporting(true);

    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'css') {
      content = `/* Design Tokens — Generated by STYLESYNC */
/* Source: ${url} */

:root {
  /* Colors */
  --color-primary:   ${tokens.colors.primary};
  --color-secondary: ${tokens.colors.secondary};
  --color-accent:    ${tokens.colors.accent};
  --color-neutral:   ${tokens.colors.neutral};
  --color-dark:      ${tokens.colors.dark};
  --color-error:     ${tokens.colors.error};

  /* Typography */
  --font-heading:   '${tokens.typography.headingFont}', system-ui, sans-serif;
  --font-body:      '${tokens.typography.bodyFont}', system-ui, sans-serif;
  --font-size-base: ${tokens.typography.baseSizeValue}px;

  /* Spacing */
  --spacing-unit: ${tokens.spacing.unit}px;
  --spacing-xs:   ${tokens.spacing.unit * 1}px;
  --spacing-sm:   ${tokens.spacing.unit * 2}px;
  --spacing-md:   ${tokens.spacing.unit * 4}px;
  --spacing-lg:   ${tokens.spacing.unit * 6}px;
  --spacing-xl:   ${tokens.spacing.unit * 8}px;
  --spacing-2xl:  ${tokens.spacing.unit * 12}px;
}`;
      filename = 'design-tokens.css';
      mimeType = 'text/css';
    } else if (format === 'json') {
      content = JSON.stringify({ source: url, tokens }, null, 2);
      filename = 'design-tokens.json';
      mimeType = 'application/json';
    } else {
      content = `/** Tailwind Design Tokens — Generated by STYLESYNC */
/** Source: ${url} */

export default {
  theme: {
    extend: {
      colors: {
        primary:   '${tokens.colors.primary}',
        secondary: '${tokens.colors.secondary}',
        accent:    '${tokens.colors.accent}',
        neutral:   '${tokens.colors.neutral}',
        dark:      '${tokens.colors.dark}',
        error:     '${tokens.colors.error}',
      },
      fontFamily: {
        heading: ['${tokens.typography.headingFont}', 'system-ui', 'sans-serif'],
        body:    ['${tokens.typography.bodyFont}',    'system-ui', 'sans-serif'],
      },
      fontSize: {
        base: '${tokens.typography.baseSizeValue}px',
      },
      spacing: {
        unit: '${tokens.spacing.unit}px',
      },
    },
  },
};`;
      filename = 'tailwind.config.js';
      mimeType = 'text/javascript';
    }

    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
    setExporting(false);
  };

  /* ─ CSS variables to inject into preview ─ */
  const tokenCssVars = tokens ? {
    '--color-primary':   tokens.colors.primary,
    '--color-secondary': tokens.colors.secondary,
    '--color-accent':    tokens.colors.accent,
    '--color-neutral':   tokens.colors.neutral,
    '--color-dark':      tokens.colors.dark,
    '--color-error':     tokens.colors.error,
    '--font-heading':    `'${tokens.typography.headingFont}', system-ui, sans-serif`,
    '--font-body':       `'${tokens.typography.bodyFont}', system-ui, sans-serif`,
    '--font-size-base':  `${tokens.typography.baseSizeValue}px`,
    '--spacing-unit':    `${tokens.spacing.unit}px`,
  } as React.CSSProperties : {};

  /* ─ Determine if a field has been user-modified vs extracted ─ */
  const isModified = (path: string, _value: any): boolean => {
    if (!extractedTokens) return false;
    const parts = path.split('.');
    let extracted: any = extractedTokens;
    let current: any = tokens;
    for (const p of parts) {
      extracted = extracted?.[p];
      current = current?.[p];
    }
    return extracted !== current;
  };

  const getTokenState = (field: string, value: any): 'locked' | 'modified' | 'extracted' => {
    if (lockedFields.includes(field)) return 'locked';
    if (isModified(field, value)) return 'modified';
    return 'extracted';
  };

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">
            <span className="header-logo-mark">S</span>
          </div>
          <span className="header-name">STYLESYNC</span>
          <span className="header-tagline">Design token extraction engine</span>
        </div>

        {tokens && url && (
          <div className="header-site-badge">
            <span className={`dot${usedFallback ? ' fallback' : ''}`} />
            <span className="site-url-text">{url}</span>
            {usedFallback && <span style={{ flexShrink: 0, opacity: 0.7 }}>· fallback</span>}
          </div>
        )}
      </header>

      {/* ── Main ── */}
      <main className="app-main">
        {/* Fallback notice (non-blocking, shown when tokens loaded but via fallback) */}
        {tokens && usedFallback && !error && (
          <div className="fallback-notice">
            <span className="fallback-notice-icon">⚡</span>
            <span>
              Live scraping was blocked — <strong>default tokens</strong> applied.
              Edit them manually, then export.
            </span>
          </div>
        )}

        {/* Error card (shown when error is present AND no tokens, or on top if fallback with error) */}
        {error && !tokens && (
          <ErrorCard
            error={error}
            errorType={errorType}
            onDismiss={() => setError(null)}
            onEnterManually={() => {
              setError(null);
              // No-op: user can scroll to see empty editors after clearing error
            }}
          />
        )}

        <div className="dashboard-layout">
          {/* ── Left sidebar ── */}
          <div>
            {/* URL Input panel */}
            <div className="panel url-panel">
              <div className="panel-header">
                <h2 className="panel-title">Scrape Website</h2>
              </div>
              <div className="panel-body">
                <form onSubmit={handleScrape} className="url-form">
                  <div className="url-input-row">
                    <input
                      ref={urlInputRef}
                      type="url"
                      className="url-input-field"
                      value={urlInput}
                      onChange={(e) => { setUrlInput(e.target.value); setUrlError(''); }}
                      placeholder="https://stripe.com"
                      disabled={loading}
                    />
                    <button type="submit" className="btn-scrape" disabled={loading}>
                      {loading
                        ? <><Loader2 size={13} className="animate-spin" /> Scanning</>
                        : 'Extract'}
                    </button>
                  </div>
                  {urlError && (
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--ui-red)' }}>{urlError}</p>
                  )}
                </form>
              </div>
            </div>

            {/* Token editors — only shown when tokens exist */}
            {tokens && (
              <div className="editors-stack">
                {/* Colors */}
                <div className="panel">
                  <div className="panel-header">
                    <h2 className="panel-title">Colors</h2>
                    <span className="token-state-badge extracted">
                      {lockedFields.some(f => f.startsWith('colors.'))
                        ? 'partial lock'
                        : 'extracted'}
                    </span>
                  </div>
                  <div className="panel-body">
                    <ColorEditor
                      colors={tokens.colors}
                      onChange={(colors) => { updateColors(colors); handleUpdateToken(); }}
                      lockedFields={lockedFields}
                      onToggleLock={handleToggleLock}
                    />
                  </div>
                </div>

                {/* Typography */}
                <div className="panel">
                  <div className="panel-header">
                    <h2 className="panel-title">Typography</h2>
                    <span className="token-state-badge extracted">extracted</span>
                  </div>
                  <div className="panel-body">
                    <TypographyEditor
                      typography={tokens.typography}
                      onChange={(typography) => { updateTypography(typography); handleUpdateToken(); }}
                      lockedFields={lockedFields}
                      onToggleLock={handleToggleLock}
                    />
                  </div>
                </div>

                {/* Export */}
                <div className="panel">
                  <div className="panel-header">
                    <h2 className="panel-title">Export Tokens</h2>
                  </div>
                  <div className="panel-body">
                    <div className="export-btns">
                      <button className="btn-export" onClick={() => handleExport('css')} disabled={exporting}>
                        <Download size={12} /> CSS
                      </button>
                      <button className="btn-export" onClick={() => handleExport('json')} disabled={exporting}>
                        <Download size={12} /> JSON
                      </button>
                      <button className="btn-export" onClick={() => handleExport('tailwind')} disabled={exporting}>
                        <Download size={12} /> Tailwind
                      </button>
                    </div>
                    <button className="btn-reset" onClick={reset}>
                      <RotateCcw size={12} style={{ display: 'inline', marginRight: 5 }} />
                      Clear & start over
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Preview ── */}
          <div>
            {loading && (
              <div className="preview-container">
                <ParseSkeleton stepLabel="Analyzing CSS and extracting color palette" />
              </div>
            )}

            {tokens && !loading && (
              <div className="preview-container" style={tokenCssVars}>
                <div className="preview-tabs">
                  {(['components', 'colors', 'tokens'] as const).map((tab) => (
                    <button
                      key={tab}
                      className={`preview-tab${activePreviewTab === tab ? ' active' : ''}`}
                      onClick={() => setActivePreviewTab(tab)}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="preview-body">
                  {activePreviewTab === 'components' && (
                    <ComponentPreview
                      colors={tokens.colors}
                      typography={tokens.typography}
                      spacing={tokens.spacing}
                    />
                  )}

                  {activePreviewTab === 'colors' && (
                    <div>
                      <div className="preview-section-label">Color Palette</div>
                      <div className="preview-color-swatches">
                        {Object.entries(tokens.colors).map(([name, hex]) => (
                          <div className="color-swatch-item" key={name}>
                            <div className="swatch-block" style={{ background: hex }} />
                            <span className="swatch-name">{name}</span>
                            <span className="swatch-hex">{hex}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activePreviewTab === 'tokens' && (
                    <div>
                      <div className="preview-section-label">Token Reference</div>
                      <table className="token-reference-table">
                        <thead>
                          <tr>
                            <th>CSS Variable</th>
                            <th>Value</th>
                            <th>State</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            { name: '--color-primary',   value: tokens.colors.primary,   field: 'colors.primary' },
                            { name: '--color-secondary', value: tokens.colors.secondary, field: 'colors.secondary' },
                            { name: '--color-accent',    value: tokens.colors.accent,    field: 'colors.accent' },
                            { name: '--color-neutral',   value: tokens.colors.neutral,   field: 'colors.neutral' },
                            { name: '--color-dark',      value: tokens.colors.dark,      field: 'colors.dark' },
                            { name: '--color-error',     value: tokens.colors.error,     field: 'colors.error' },
                            { name: '--font-heading',    value: tokens.typography.headingFont, field: 'typography.headingFont' },
                            { name: '--font-body',       value: tokens.typography.bodyFont,    field: 'typography.bodyFont' },
                            { name: '--font-size-base',  value: `${tokens.typography.baseSizeValue}px`, field: 'typography.baseSizeValue' },
                            { name: '--spacing-unit',    value: `${tokens.spacing.unit}px`, field: 'spacing.unit' },
                          ].map((row) => {
                            const state = getTokenState(row.field, row.value);
                            return (
                              <tr key={row.name}>
                                <td><span className="token-var-name">{row.name}</span></td>
                                <td>
                                  <span className="token-value">{row.value}</span>
                                  {row.name.startsWith('--color') && (
                                    <span style={{ display: 'inline-block', width: 12, height: 12, background: row.value, borderRadius: 2, marginLeft: 6, verticalAlign: 'middle', border: '1px solid rgba(0,0,0,0.1)' }} />
                                  )}
                                </td>
                                <td>
                                  <span className={`token-state-dot ${state}`} />
                                  <span style={{ fontSize: 11, color: 'var(--ui-text-muted)' }}>{state}</span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!tokens && !loading && (
              <div className="preview-container">
                <div className="empty-state">
                  <div className="empty-state-icon">🎨</div>
                  <h2>Extract a design system</h2>
                  <p>
                    Paste any website URL and STYLESYNC will extract its colors,
                    typography, and spacing into editable design tokens.
                  </p>
                  <div className="empty-tip">
                    💡 Try: stripe.com · linear.app · vercel.com · notion.so
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
