'use client';

import { useState } from 'react';
import { getMissingLocales, SUPPORTED_LOCALES, type Locale, type LocalizedText } from '@portfolio/shared';

export function MultilingualInput({
  label,
  value,
  onChange,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  const [activeTab, setActiveTab] = useState<Locale>('uz');
  const missing = getMissingLocales(value);

  const currentVal = value?.[activeTab] ?? '';

  function handleChange(text: string) {
    onChange({
      uz: value?.uz ?? '',
      ru: value?.ru ?? '',
      en: value?.en ?? '',
      [activeTab]: text,
    });
  }

  const fieldStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold" style={{ color: 'var(--admin-text)' }}>
          {label}
        </label>
        <div
          className="inline-flex items-center p-0.5 rounded-lg border"
          style={{
            backgroundColor: 'var(--admin-surface-alt)',
            borderColor: 'var(--admin-border)',
          }}
        >
          {SUPPORTED_LOCALES.map((lang) => {
            const isActive = activeTab === lang;
            const isMissing = missing.includes(lang);
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setActiveTab(lang)}
                className="relative px-2 py-0.5 rounded text-[11px] font-bold uppercase cursor-pointer"
                style={
                  isActive
                    ? { backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }
                    : { color: 'var(--admin-text-muted)' }
                }
              >
                {lang}
                {isMissing && (
                  <span
                    title={`${lang.toUpperCase()} bo‘sh`}
                    className="inline-block w-1.5 h-1.5 rounded-full ml-1 align-middle"
                    style={{ backgroundColor: 'var(--admin-warning)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {multiline ? (
        <textarea
          rows={3}
          value={currentVal}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none resize-y"
          style={fieldStyle}
        />
      ) : (
        <input
          type="text"
          value={currentVal}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={fieldStyle}
        />
      )}
    </div>
  );
}
