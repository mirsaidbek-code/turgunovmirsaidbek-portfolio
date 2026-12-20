'use client';

import { useEffect, useRef, useState } from 'react';
import { Copy, Sparkles, Trash2, Upload } from 'lucide-react';
import type { MediaAssetDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';

export default function AdminMediaPage() {
  const { t } = useAdmin();
  const inputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<MediaAssetDto[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setAssets(await apiFetch<MediaAssetDto[]>('/admin/media'));
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleUpload(file: File) {
    const form = new FormData();
    form.append('file', file);
    await apiFetch('/admin/media', { method: 'POST', body: form });
    setNotice('Fayl WebP optimizatsiya bilan Supabase Storage’ga yuklandi!');
    await load();
  }

  async function cleanupOrphans() {
    const res = await apiFetch<{ deletedCount: number }>('/admin/media/orphans', {
      method: 'DELETE',
    });
    setNotice(`${res.deletedCount} ta ishlatilmayotgan (orphan) fayl tozalandi.`);
    await load();
  }

  async function remove(id: string) {
    await apiFetch(`/admin/media/${id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('media')}</h1>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.svg,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUpload(f);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            <Upload className="w-4 h-4" />
            <span>Yuklash</span>
          </button>
          <button
            type="button"
            onClick={cleanupOrphans}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-warning)' }}
          >
            <Sparkles className="w-4 h-4" />
            <span>Orphan tozalash</span>
          </button>
        </div>
      </div>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {assets.map((a) => (
          <div
            key={a.id}
            className="p-3 rounded-2xl border flex flex-col gap-2"
            style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            {a.mimeType.startsWith('image/') ? (
              <img src={a.url} alt={a.fileName} className="w-full h-32 object-cover rounded-lg" />
            ) : (
              <div className="w-full h-32 rounded-lg flex items-center justify-center text-xs font-mono" style={{ backgroundColor: 'var(--admin-bg)' }}>
                {a.mimeType}
              </div>
            )}
            <p className="text-xs font-semibold truncate">{a.fileName}</p>
            <p className="text-[11px]" style={{ color: 'var(--admin-text-muted)' }}>
              {(a.sizeBytes / 1024).toFixed(1)} KB
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(a.url);
                  setNotice('URL nusxalandi!');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--admin-border)' }}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>URL</span>
              </button>
              <button
                type="button"
                onClick={() => remove(a.id)}
                className="p-1.5 rounded-lg border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
