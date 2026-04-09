import React from 'react';

interface ComponentPreviewProps {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    neutral: string;
    dark?: string;
    error?: string;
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

/**
 * ComponentPreview renders sample UI components that exclusively consume
 * CSS custom properties (--color-primary, --font-heading, etc.) via CSS classes
 * defined in App.css. The parent (Dashboard) injects the actual token values
 * as CSS variables on the container element, so these components react
 * instantly (<100ms) when tokens are edited.
 */
export const ComponentPreview: React.FC<ComponentPreviewProps> = () => {
  return (
    <div>
      {/* ── Buttons ── */}
      <div className="preview-section">
        <div className="preview-section-label">Buttons</div>
        <div className="preview-btn-row">
          <button className="btn btn-primary">Primary</button>
          <button className="btn btn-secondary">Secondary</button>
          <button className="btn btn-accent">Accent</button>
          <button className="btn btn-ghost">Ghost</button>
        </div>
      </div>

      {/* ── Input Fields ── */}
      <div className="preview-section">
        <div className="preview-section-label">Input Fields</div>
        <div className="preview-inputs">
          <input className="preview-input" type="text" placeholder="Default state" readOnly />
          <input className="preview-input" type="text" placeholder="Focus state — border uses --color-primary" />
          <input className="preview-input error" type="text" placeholder="Error state — border uses --color-error" readOnly />
        </div>
      </div>

      {/* ── Cards ── */}
      <div className="preview-section">
        <div className="preview-section-label">Cards</div>
        <div className="preview-cards">
          <div className="preview-card">
            <div className="preview-card-title">Card Title</div>
            <div className="preview-card-body">
              Background uses <code>--color-neutral</code>. Text uses <code>--color-dark</code>.
            </div>
          </div>
          <div className="preview-card preview-card-accent">
            <div className="preview-card-title">Accent Card</div>
            <div className="preview-card-body">
              Title uses <code>--color-accent</code>. Body font via <code>--font-body</code>.
            </div>
          </div>
        </div>
      </div>

      {/* ── Typography Scale ── */}
      <div className="preview-section">
        <div className="preview-section-label">Typography Scale</div>
        <div className="preview-type-scale">
          <p className="type-h1">Heading H1 — <code>--font-heading</code></p>
          <p className="type-h2">Heading H2</p>
          <p className="type-h3">Heading H3</p>
          <p className="type-body">
            Body text at <code>--font-size-base</code>. Uses <code>--font-body</code> and <code>--color-secondary</code>.
          </p>
          <p className="type-small">Small caption text — muted color</p>
        </div>
      </div>
    </div>
  );
};
