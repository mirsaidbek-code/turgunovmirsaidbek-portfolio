'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { resolveLocalizedText, type LocalizedText, type ServiceDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';
import { MultilingualInput } from '@/components/admin/MultilingualInput';
import { AVAILABLE_ICON_NAMES } from '@/components/public/IconRenderer';

export default function AdminServicesPage() {
  const { t, locale } = useAdmin();
  const [items, setItems] = useState<ServiceDto[]>([]);
  const [icon, setIcon] = useState('layout');
  const [badge, setBadge] = useState('');
  const [title, setTitle] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ uz: '', ru: '', en: '' });

  async function load() {
    setItems(await apiFetch<ServiceDto[]>('/admin/services'));
  }
  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/services', {
      method: 'POST',
      body: JSON.stringify({ icon, badge: badge || null, title, description }),
    });
    setBadge('');
    setTitle({ uz: '', ru: '', en: '' });
    setDescription({ uz: '', ru: '', en: '' });
    await load();
  }

  async function handleReorder(next: ServiceDto[]) {
    setItems(next);
    await apiFetch('/admin/services/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function remove(id: string) {
    await apiFetch(`/admin/services/${id}`, { method: 'DELETE' });
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('services')}</h1>

      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <select
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        >
          {AVAILABLE_ICON_NAMES.map((ic) => (
            <option key={ic} value={ic}>
              {ic}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Badge (01, Popular...)"
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <MultilingualInput label="Xizmat nomi" value={title} onChange={setTitle} />
        <MultilingualInput label="Xizmat tavsifi" multiline value={description} onChange={setDescription} />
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
              <p className="font-bold text-sm">{resolveLocalizedText(item.title, locale)}</p>
              <p className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
                {item.icon} • {item.badge || '-'}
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
