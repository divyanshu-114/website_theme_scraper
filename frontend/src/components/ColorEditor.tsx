import React, { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Lock, Unlock } from 'lucide-react';

interface ColorEditorProps {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    neutral: string;
    dark?: string;
    error?: string;
  };
  onChange: (colors: any) => void;
  lockedFields: string[];
  onToggleLock: (field: string) => void;
}

const COLOR_KEYS: Array<{ key: string; label: string }> = [
  { key: 'primary',   label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent',    label: 'Accent' },
  { key: 'neutral',   label: 'Neutral' },
  { key: 'dark',      label: 'Dark' },
  { key: 'error',     label: 'Error' },
];

export const ColorEditor: React.FC<ColorEditorProps> = ({
  colors,
  onChange,
  lockedFields,
  onToggleLock,
}) => {
  const [openPicker, setOpenPicker] = useState<string | null>(null);
  // Track which lock buttons just fired so we can replay animation on re-lock
  const [lockAnimKey, setLockAnimKey] = useState<Record<string, number>>({});

  const handleColorChange = (key: string, newColor: string) => {
    if (lockedFields.includes(`colors.${key}`)) return;
    onChange({ ...colors, [key]: newColor });
  };

  const handleLockToggle = (key: string) => {
    // Bump animation key so the CSS animation re-fires
    setLockAnimKey((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    onToggleLock(`colors.${key}`);
  };

  return (
    <div className="color-tokens-grid">
      {COLOR_KEYS.map(({ key, label }) => {
        const fieldPath = `colors.${key}`;
        const value: string = (colors as any)[key] || '#cccccc';
        const isLocked = lockedFields.includes(fieldPath);

        return (
          <div
            key={key}
            className="color-token-card"
            data-locked={isLocked ? 'true' : 'false'}
          >
            {/* Top row: label + lock button */}
            <div className="color-token-top">
              <span className="color-token-label">{label}</span>
              <button
                className={`lock-btn${isLocked ? ' is-locked' : ''}`}
                onClick={() => handleLockToggle(key)}
                title={isLocked ? `Unlock ${label}` : `Lock ${label} (survives re-scrape)`}
              >
                {/* Re-keying the icon forces the animation to replay on toggle */}
                <span
                  key={lockAnimKey[key] ?? 0}
                  className="lock-icon"
                >
                  {isLocked
                    ? <Lock size={13} />
                    : <Unlock size={13} />}
                </span>
              </button>
            </div>

            {/* Swatch + hex input */}
            <div className="color-swatch-row">
              <button
                className="color-swatch-btn"
                style={{ background: value }}
                onClick={() => setOpenPicker(openPicker === key ? null : key)}
                title={`Pick ${label} color`}
                disabled={isLocked}
              />
              <input
                className="color-hex-input"
                type="text"
                value={value}
                onChange={(e) => handleColorChange(key, e.target.value)}
                disabled={isLocked}
                placeholder="#000000"
                spellCheck={false}
              />
            </div>

            {/* Color picker popover */}
            {openPicker === key && !isLocked && (
              <div className="color-picker-popover">
                <HexColorPicker
                  color={value}
                  onChange={(c) => handleColorChange(key, c)}
                  style={{ width: '100%' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
