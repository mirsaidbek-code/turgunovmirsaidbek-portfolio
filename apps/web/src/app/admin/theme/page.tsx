'use client';

import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  SITE_THEME_KEYS,
  type ThemeMode,
} from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { ColorPicker } from '@/components/admin/ColorPicker';

interface ThemeRow {
  mode: ThemeMode;
  variables: Record<string, string>;
}

export default function AdminThemePage() {
  const { t } = useAdmin();
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [themes, setThemes] = useState<Record<ThemeMode, Record<string, string>>>({
    light: { ...DEFAULT_LIGHT_THEME },
    dark: { ...DEFAULT_DARK_THEME },
  });
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    const rows = await apiFetch<ThemeRow[]>('/admin/theme');
    const light = rows.find((r) => r.mode === 'light')?.variables || DEFAULT_LIGHT_THEME;
    const dark = rows.find((r) => r.mode === 'dark')?.variables || DEFAULT_DARK_THEME;
    setThemes({ light: { ...DEFAULT_LIGHT_THEME, ...light }, dark: { ...DEFAULT_DARK_THEME, ...dark } });
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveMode() {
    await apiFetch('/admin/theme', {
      method: 'PUT',
      body: JSON.stringify({ mode, variables: themes[mode] }),
    });
    setNotice(t('saved'));
  }

  async function resetAll() {
    await apiFetch('/admin/theme/reset', { method: 'POST' });
    await load();
    setNotice('Default ranglarga qaytarildi!');
  }

  const currentVars = themes[mode];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('theme')}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--admin-border)' }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Defaultga qaytarish</span>
          </button>
          <button
            type="button"
            onClick={saveMode}
            className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            {t('save')}
          </button>
        </div>
      </div>

      <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
        Eslatma: Bu ranglar faqat Public sayt (<code>--site-*</code>) uchun ishlaydi — Admin panel (<code>--admin-*</code>) to‘liq izolyatsiyalangan.
      </p>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <div className="flex items-center gap-2">
        {(['dark', 'light'] as ThemeMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className="px-4 py-2 rounded-xl text-sm font-bold uppercase cursor-pointer border"
            style={
              mode === m
                ? { backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)', borderColor: 'var(--admin-accent)' }
                : { borderColor: 'var(--admin-border)' }
            }
          >
            {m}
          </button>
        ))}
      </div>

      {/* Live Preview Card */}
      <div
        className="p-6 rounded-2xl border flex flex-col gap-3"
        style={{
          backgroundColor: currentVars['--site-bg-primary'],
          borderColor: currentVars['--site-border-default'],
          color: currentVars['--site-text-primary'],
        }}
      >
        <span className="text-xs font-bold uppercase" style={{ color: currentVars['--site-accent-primary'] }}>
          JONLI PREVIEW ({mode.toUpperCase()})
        </span>
        <div
          className="p-4 rounded-xl border"
          style={{
            backgroundColor: currentVars['--site-bg-card'],
            borderColor: currentVars['--site-border-default'],
          }}
        >
          <h3 className="font-bold text-lg">Mirsaidbek Turgunov</h3>
          <p className="text-sm mt-1" style={{ color: currentVars['--site-text-secondary'] }}>
            CSS Variables orqali boshqariladigan jonli dizayn ko‘rinishi.
          </p>
          <span
            className="inline-block mt-3 px-4 py-1.5 rounded-lg text-xs font-semibold"
            style={{
              backgroundColor: currentVars['--site-accent-primary'],
              color: currentVars['--site-on-accent'],
            }}
          >
            Loyihalarimni ko‘rish
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SITE_THEME_KEYS.map((key) => (
          <ColorPicker
            key={key}
            label={key}
            value={currentVars[key] || '#000000'}
            onChange={(val) =>
              setThemes({
                ...themes,
                [mode]: { ...themes[mode], [key]: val },
              })
            }
          />
        ))}
      </div>
    </div>
  );
}
