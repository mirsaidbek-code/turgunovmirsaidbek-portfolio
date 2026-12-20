'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { resolveLocalizedText, type ExperienceDto, type LocalizedText } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

export default function AdminExperiencePage() {
  const { t, locale } = useAdmin();
  const [items, setItems] = useState<ExperienceDto[]>([]);
  const [company, setCompany] = useState('');
  const [companyLogoUrl, setCompanyLogoUrl] = useState<string | null>(null);
  const [role, setRole] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [startDate, setStartDate] = useState('2024-01');
  const [endDate, setEndDate] = useState('');
  const [isCurrent, setIsCurrent] = useState(true);
  const [tagsText, setTagsText] = useState('');

  async function load() {
    setItems(await apiFetch<ExperienceDto[]>('/admin/experience'));
  }
  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/experience', {
      method: 'POST',
      body: JSON.stringify({
        company,
        companyLogoUrl,
        role,
        description,
        startDate,
        endDate: isCurrent ? null : endDate || null,
        isCurrent,
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setCompany('');
    setCompanyLogoUrl(null);
    setRole({ uz: '', ru: '', en: '' });
    setDescription({ uz: '', ru: '', en: '' });
    setTagsText('');
    await load();
  }

  async function handleReorder(next: ExperienceDto[]) {
    setItems(next);
    await apiFetch('/admin/experience/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function remove(id: string) {
    await apiFetch(`/admin/experience/${id}`, { method: 'DELETE' });
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('experience')}</h1>

      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <input
          type="text"
          required
          placeholder="Kompaniya nomi"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Teglar (vergul bilan: Next.js, NestJS)"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <MultilingualInput label="Lavozim" value={role} onChange={setRole} />
        <MultilingualInput label="Tavsif" multiline value={description} onChange={setDescription} />
        <input
          type="text"
          required
          placeholder="Boshlanish (2024-01)"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <div className="flex items-center gap-3">
          <input
            type="text"
            disabled={isCurrent}
            placeholder="Tugash (2025-12)"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="flex-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
            style={inputStyle}
          />
          <label className="flex items-center gap-1.5 text-xs font-semibold">
            <input type="checkbox" checked={isCurrent} onChange={(e) => setIsCurrent(e.target.checked)} />
            Hozirgi
          </label>
        </div>
        <div className="md:col-span-2">
          <ImageUpload label="Kompaniya logosi" value={companyLogoUrl} onChange={setCompanyLogoUrl} />
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer justify-self-start"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          {t('add')}
        </button>
      </form>

      <DragSortList
        items={items}
        onReorder={handleReorder}
        renderItem={(item) => (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm">
                {resolveLocalizedText(item.role, locale)} — {item.company}
              </p>
              <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
                {item.startDate} — {item.isCurrent ? 'Hozirgacha' : item.endDate}
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(item.id)}
              className="p-2 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      />
    </div>
  );
}
