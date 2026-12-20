'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import type { MessageDto, MessageStatus } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';

const STATUSES: MessageStatus[] = ['NEW', 'READ', 'REPLIED', 'ARCHIVED'];

export default function AdminMessagesPage() {
  const { t } = useAdmin();
  const [items, setItems] = useState<MessageDto[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [q, setQ] = useState('');
  const [retryingId, setRetryingId] = useState<string | null>(null);

  async function load() {
    const params = new URLSearchParams();
    if (filter) params.set('status', filter);
    if (q.trim()) params.set('q', q.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';
    setItems(await apiFetch<MessageDto[]>(`/admin/messages${qs}`));
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function updateStatus(id: string, status: MessageStatus) {
    await apiFetch(`/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  }

  async function retry(id: string) {
    setRetryingId(id);
    try {
      await apiFetch(`/admin/messages/${id}/retry`, { method: 'POST' });
      await load();
    } finally {
      setRetryingId(null);
    }
  }

  async function remove(id: string) {
    await apiFetch(`/admin/messages/${id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('messages')}</h1>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
        >
          <option value="">Barcha statuslar</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Qidirish (ism, kontakt, matn)..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void load()}
          className="flex-1 min-w-[200px] rounded-lg border px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
        />
        <button
          type="button"
          onClick={() => void load()}
          className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          Qidirish
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((m) => (
          <div
            key={m.id}
            className="p-4 rounded-2xl border flex flex-col gap-3"
            style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-sm">
                  {m.name} — <span style={{ color: 'var(--admin-accent)' }}>{m.contact}</span>
                </p>
                {m.subject && (
                  <p className="text-xs font-semibold mt-0.5">{m.subject}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.status}
                  onChange={(e) => updateStatus(m.id, e.target.value as MessageStatus)}
                  className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--admin-bg)', borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => remove(m.id)}
                  className="p-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-sm whitespace-pre-wrap">{m.body}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--admin-border)' }}>
              <div className="flex flex-wrap items-center gap-2">
                <span style={{ color: m.telegramSent ? 'var(--admin-success)' : 'var(--admin-warning)' }}>
                  Telegram: {m.telegramSent ? 'Yuborildi' : 'Yuborilmadi'}
                </span>
                <span>•</span>
                <span style={{ color: m.emailSent ? 'var(--admin-success)' : 'var(--admin-warning)' }}>
                  Email: {m.emailSent ? 'Yuborildi' : 'Yuborilmadi'}
                </span>
                {m.notificationError && (
                  <span style={{ color: 'var(--admin-danger)' }}>({m.notificationError})</span>
                )}
              </div>
              {(!m.telegramSent || !m.emailSent) && (
                <button
                  type="button"
                  disabled={retryingId === m.id}
                  onClick={() => retry(m.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold border cursor-pointer"
                  style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-accent)' }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{retryingId === m.id ? '...' : 'Retry'}</span>
                </button>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm py-8 text-center" style={{ color: 'var(--admin-text-muted)' }}>
            Arizalar topilmadi.
          </p>
        )}
      </div>
    </div>
  );
}
