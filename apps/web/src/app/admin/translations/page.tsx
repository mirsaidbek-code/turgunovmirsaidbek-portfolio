'use client';

import { useEffect, useState } from 'react';
import type { LocalizedText } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

interface TranslationRow {
  id: string;
  key: string;
  group: string;
  value: LocalizedText;
}

export default function AdminTranslationsPage() {
  const { t } = useAdmin();
  const [rows, setRows] = useState<TranslationRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void apiFetch<TranslationRow[]>('/admin/translations').then(setRows).catch(() => null);
  }, []);

  async function handleSave() {
    setSaving(true);
    setNotice(null);
    try {
      const updated = await apiFetch<TranslationRow[]>('/admin/translations', {
        method: 'PUT',
        body: JSON.stringify({
          items: rows.map((r) => ({ key: r.key, group: r.group, value: r.value })),
        }),
      });
      setRows(updated);
      setNotice(t('saved'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('translations')}</h1>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          {saving ? '...' : t('save')}
        </button>
      </div>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map((row, idx) => (
          <div
            key={row.key}
            className="p-4 rounded-2xl border"
            style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            <MultilingualInput
              label={`${row.group} / ${row.key}`}
              value={row.value}
              onChange={(next) => {
                const copy = [...rows];
                copy[idx] = { ...row, value: next };
                setRows(copy);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
