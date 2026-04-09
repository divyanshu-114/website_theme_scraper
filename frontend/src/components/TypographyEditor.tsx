import React from 'react';
import { Lock, Unlock } from 'lucide-react';

interface TypographyEditorProps {
  typography: {
    headingFont: string;
    bodyFont: string;
    baseSize: string;
    baseSizeValue: number;
  };
  onChange: (typography: any) => void;
  lockedFields: string[];
  onToggleLock: (field: string) => void;
}

const FONTS = [
  'Inter',
  'Poppins',
  'Roboto',
  'Open Sans',
  'Lato',
  'Nunito',
  'Raleway',
  'Playfair Display',
  'Merriweather',
  'Montserrat',
  'Georgia',
  'Times New Roman',
  'Arial',
  'system-ui',
];

export const TypographyEditor: React.FC<TypographyEditorProps> = ({
  typography,
  onChange,
  lockedFields,
  onToggleLock,
}) => {
  const handleChange = (key: string, value: any) => {
    if (lockedFields.includes(`typography.${key}`)) return;
    const updated = { ...typography, [key]: value };
    if (key === 'baseSize') {
      const n = parseInt(value);
      if (!isNaN(n)) updated.baseSizeValue = n;
    }
    onChange(updated);
  };

  const renderField = (
    label: string,
    key: string,
    value: any,
    type: 'select' | 'input' = 'input'
  ) => {
    const isLocked = lockedFields.includes(`typography.${key}`);
    return (
      <div className="typo-field" key={key}>
        <div className="field-label-row">
          <label className="field-label">{label}</label>
          <button
            className={`lock-btn${isLocked ? ' is-locked' : ''}`}
            onClick={() => onToggleLock(`typography.${key}`)}
            title={isLocked ? 'Unlock' : 'Lock (survives re-scrape)'}
          >
            <span className="lock-icon">
              {isLocked ? <Lock size={12} /> : <Unlock size={12} />}
            </span>
          </button>
        </div>

        {type === 'select' ? (
          <select
            className="field-select"
            value={value}
            onChange={(e) => handleChange(key, e.target.value)}
            disabled={isLocked}
          >
            {/* Show current font even if not in list */}
            {!FONTS.includes(value) && (
              <option value={value}>{value} (extracted)</option>
            )}
            {FONTS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        ) : (
          <input
            className="field-input"
            type="text"
            value={value}
            onChange={(e) => handleChange(key, e.target.value)}
            disabled={isLocked}
            style={{ fontFamily: 'Monaco, Menlo, monospace', fontSize: 12 }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="typo-fields">
      {renderField('Heading Font', 'headingFont', typography.headingFont, 'select')}
      {renderField('Body Font',    'bodyFont',    typography.bodyFont,    'select')}
      {renderField('Base Size',    'baseSize',    typography.baseSize)}

      {/* Live preview */}
      <div className="typo-preview">
        <p
          style={{
            fontFamily: `'${typography.headingFont}', system-ui, sans-serif`,
            fontSize: `${typography.baseSizeValue * 1.25}px`,
            fontWeight: 700,
            margin: '0 0 4px',
            color: 'var(--ui-text)',
          }}
        >
          Heading Preview
        </p>
        <p
          style={{
            fontFamily: `'${typography.bodyFont}', system-ui, sans-serif`,
            fontSize: `${typography.baseSizeValue}px`,
            margin: 0,
            color: 'var(--ui-text-muted)',
            lineHeight: 1.6,
          }}
        >
          Body text at {typography.baseSizeValue}px
        </p>
      </div>
    </div>
  );
};
