'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { ContactChannelDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';

export default function AdminContactsPage() {
  const { t } = useAdmin();
  const [items, setItems] = useState<ContactChannelDto[]>([]);
  const [type, setType] = useState<ContactChannelDto['type']>('telegram');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState('send');

  async function load() {
    setItems(await apiFetch<ContactChannelDto[]>('/admin/contacts'));
  }
  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/contacts', {
      method: 'POST',
      body: JSON.stringify({ type, label, url, icon }),
    });
    setLabel('');
    setUrl('');
    await load();
  }

  async function handleReorder(next: ContactChannelDto[]) {
    setItems(next);
    await apiFetch('/admin/contacts/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function remove(id: string) {
    await apiFetch(`/admin/contacts/${id}`, { method: 'DELETE' });
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('contacts')}</h1>

      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <select
          value={type}
          onChange={(e) => {
            const next = e.target.value as ContactChannelDto['type'];
            setType(next);
            const iconMap: Record<string, string> = {
              telegram: 'send',
              instagram: 'instagram',
              linkedin: 'linkedin',
              phone: 'phone',
              github: 'github',
              email: 'mail',
              custom: 'link',
            };
            setIcon(iconMap[next] || 'link');
          }}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        >
          <option value="telegram">Telegram</option>
          <option value="instagram">Instagram</option>
          <option value="linkedin">LinkedIn</option>
          <option value="phone">Telefon</option>
          <option value="github">GitHub</option>
          <option value="email">Email</option>
          <option value="custom">Boshqa</option>
        </select>
        <input
          type="text"
          required
          placeholder="Ko‘rinadigan matn (@mirsaidbek / +998...)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <input
          type="text"
          required
          placeholder="Havola (https://t.me/... / tel:+998...)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="md:col-span-2 rounded-lg border px-3 py-2 text-sm"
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
              <p className="font-bold text-sm capitalize">
                {item.type}: {item.label}
              </p>
              <p className="text-xs truncate" style={{ color: 'var(--admin-text-muted)' }}>
                {item.url}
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
