'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { TechnologyDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { AVAILABLE_ICON_NAMES } from '@/components/public/IconRenderer';

export default function AdminTechnologiesPage() {
  const { t } = useAdmin();
  const [items, setItems] = useState<TechnologyDto[]>([]);
  const [name, setName] = useState('');
  const [iconType, setIconType] = useState<'lucide' | 'svg' | 'image'>('lucide');
  const [iconValue, setIconValue] = useState('code');
  const [category, setCategory] = useState('');

  async function load() {
    const data = await apiFetch<TechnologyDto[]>('/admin/technologies');
    setItems(data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/technologies', {
      method: 'POST',
      body: JSON.stringify({ name, iconType, iconValue, category: category || null }),
    });
    setName('');
    setCategory('');
    await load();
  }

  async function handleReorder(next: TechnologyDto[]) {
    setItems(next);
    await apiFetch('/admin/technologies/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function toggleVisible(item: TechnologyDto) {
    await apiFetch(`/admin/technologies/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible: !item.isVisible }),
    });
    await load();
  }

  async function remove(id: string) {
    await apiFetch(`/admin/technologies/${id}`, { method: 'DELETE' });
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('technologies')}</h1>

      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <input
          type="text"
          required
          placeholder="Texnologiya nomi (masalan, Next.js)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <select
          value={iconType}
          onChange={(e) => setIconType(e.target.value as 'lucide' | 'svg' | 'image')}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        >
          <option value="lucide">Tayyor Lucide Ikona</option>
          <option value="image">Rasm URL / Upload</option>
          <option value="svg">Custom SVG (sanitarizatsiya qilinadi)</option>
        </select>

        {iconType === 'lucide' && (
          <select
            value={iconValue}
            onChange={(e) => setIconValue(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          >
            {AVAILABLE_ICON_NAMES.map((ic) => (
              <option key={ic} value={ic}>
                {ic}
              </option>
            ))}
          </select>
        )}
        {iconType === 'image' && (
          <div className="md:col-span-2">
            <ImageUpload
              label="Texnologiya rasmi"
              value={iconValue}
              onChange={(u) => setIconValue(u || '')}
            />
          </div>
        )}
        {iconType === 'svg' && (
          <textarea
            rows={3}
            placeholder="<svg viewBox='0 0 24 24'>...</svg>"
            value={iconValue}
            onChange={(e) => setIconValue(e.target.value)}
            className="md:col-span-2 rounded-lg border px-3 py-2 text-xs font-mono"
            style={inputStyle}
          />
        )}

        <input
          type="text"
          placeholder="Kategoriya (Frontend, Backend...)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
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
              <p className="font-bold text-sm">{item.name}</p>
              <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
                {item.iconType} • {item.category || 'General'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleVisible(item)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)' }}
              >
                {item.isVisible ? 'Ko‘rinadi' : 'Yashirin'}
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="p-2 rounded-lg border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
