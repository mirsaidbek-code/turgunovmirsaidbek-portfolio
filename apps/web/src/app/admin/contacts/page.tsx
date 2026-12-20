'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import type { ContactChannelDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';

const TYPE_ICON_MAP: Record<string, string> = {
  telegram: 'send',
  instagram: 'instagram',
  linkedin: 'linkedin',
  phone: 'phone',
  github: 'github',
  email: 'mail',
  custom: 'link',
};

export default function AdminContactsPage() {
  const { t } = useAdmin();
  const [items, setItems] = useState<ContactChannelDto[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<ContactChannelDto['type']>('telegram');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState('send');
  const [showInContact, setShowInContact] = useState(true);
  const [showInFooter, setShowInFooter] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setItems(await apiFetch<ContactChannelDto[]>('/admin/contacts'));
  }
  useEffect(() => {
    void load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setType('telegram');
    setLabel('');
    setUrl('');
    setIcon('send');
    setShowInContact(true);
    setShowInFooter(true);
  }

  function startEdit(item: ContactChannelDto) {
    setEditingId(item.id);
    setType(item.type);
    setLabel(item.label);
    setUrl(item.url);
    setIcon(item.icon || TYPE_ICON_MAP[item.type] || 'link');
    setShowInContact(item.showInContact);
    setShowInFooter(item.showInFooter);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload = {
        type,
        label: label.trim(),
        url: url.trim(),
        icon,
        showInContact,
        showInFooter,
      };
      if (editingId) {
        await apiFetch(`/admin/contacts/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice(t('saved'));
      } else {
        await apiFetch('/admin/contacts', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice('Kontakt qo‘shildi!');
      }
      resetForm();
      await load();
    } catch (err) {
      setNotice((err as Error).message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(next: ContactChannelDto[]) {
    setItems(next);
    await apiFetch('/admin/contacts/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function toggleVisible(item: ContactChannelDto) {
    await apiFetch(`/admin/contacts/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible: !item.isVisible }),
    });
    await load();
  }

  async function remove(id: string) {
    await apiFetch(`/admin/contacts/${id}`, { method: 'DELETE' });
    if (editingId === id) resetForm();
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('contacts')}</h1>
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text-muted)' }}
          >
            <X className="w-3.5 h-3.5" />
            <span>{t('cancel')}</span>
          </button>
        )}
      </div>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{
          backgroundColor: 'var(--admin-surface)',
          borderColor: editingId ? 'var(--admin-accent)' : 'var(--admin-border)',
        }}
      >
        {editingId && (
          <div className="md:col-span-2 text-xs font-bold uppercase" style={{ color: 'var(--admin-accent)' }}>
            Kontaktni tahrirlash rejimi
          </div>
        )}
        <select
          value={type}
          onChange={(e) => {
            const next = e.target.value as ContactChannelDto['type'];
            setType(next);
            setIcon(TYPE_ICON_MAP[next] || 'link');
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
        <div className="md:col-span-2 flex flex-wrap items-center gap-5 text-xs font-semibold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showInContact}
              onChange={(e) => setShowInContact(e.target.checked)}
            />
            <span>Aloqa bo‘limida ko‘rsatish</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showInFooter}
              onChange={(e) => setShowInFooter(e.target.checked)}
            />
            <span>Footer’da ko‘rsatish</span>
          </label>
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            {saving ? '...' : editingId ? t('save') : t('add')}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--admin-border)' }}
            >
              {t('cancel')}
            </button>
          )}
        </div>
      </form>

      <DragSortList
        items={items}
        onReorder={handleReorder}
        renderItem={(item) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold text-sm capitalize truncate">
                {item.type}: {item.label}
              </p>
              <p className="text-xs truncate" style={{ color: 'var(--admin-text-muted)' }}>
                {item.url}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(item)}
                aria-label="Edit contact"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-accent)' }}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Tahrirlash</span>
              </button>
              <button
                type="button"
                onClick={() => toggleVisible(item)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)' }}
              >
                {item.isVisible ? 'Ko‘rinadi' : 'Yashirin'}
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label="Delete contact"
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
