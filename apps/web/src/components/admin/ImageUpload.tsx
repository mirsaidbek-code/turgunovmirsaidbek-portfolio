'use client';

import { useRef, useState } from 'react';
import { FolderOpen, Upload, X } from 'lucide-react';
import type { MediaAssetDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';

export function ImageUpload({
  label,
  value,
  onChange,
  accept = 'image/*,.svg',
}: {
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAssetDto[]>([]);

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const asset = await apiFetch<MediaAssetDto>('/admin/media', {
        method: 'POST',
        body: form,
      });
      onChange(asset.url);
    } catch (err) {
      setError((err as Error).message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function openLibrary() {
    setLibraryOpen(true);
    try {
      const list = await apiFetch<MediaAssetDto[]>('/admin/media');
      setAssets(list);
    } catch {
      setAssets([]);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-semibold" style={{ color: 'var(--admin-text)' }}>
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="https://... (yoki fayl yuklang)"
          className="flex-1 min-w-[200px] rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: 'var(--admin-bg)',
            borderColor: 'var(--admin-border)',
            color: 'var(--admin-text)',
          }}
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadFile(f);
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? '...' : 'Yuklash'}</span>
        </button>
        <button
          type="button"
          onClick={openLibrary}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer"
          style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-text)' }}
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Media</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Clear"
            className="p-2 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {value && !value.endsWith('.pdf') && (
        <img
          src={value}
          alt="Preview"
          className="h-24 w-auto max-w-xs object-contain rounded-lg border p-1"
          style={{ borderColor: 'var(--admin-border)', backgroundColor: 'var(--admin-surface-alt)' }}
        />
      )}
      {error && <p className="text-xs" style={{ color: 'var(--admin-danger)' }}>{error}</p>}

      {libraryOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div
            className="w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Supabase Media Kutubxonasi</h3>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="p-1.5 rounded-lg border cursor-pointer"
                style={{ borderColor: 'var(--admin-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {assets.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onChange(a.url);
                    setLibraryOpen(false);
                  }}
                  className="p-2 rounded-xl border text-left hover:opacity-90 cursor-pointer flex flex-col gap-1.5"
                  style={{ borderColor: 'var(--admin-border)', backgroundColor: 'var(--admin-bg)' }}
                >
                  {a.mimeType.startsWith('image/') ? (
                    <img src={a.url} alt={a.fileName} className="w-full h-24 object-cover rounded" />
                  ) : (
                    <div className="w-full h-24 flex items-center justify-center text-xs font-mono">
                      {a.mimeType}
                    </div>
                  )}
                  <span className="text-xs truncate w-full">{a.fileName}</span>
                </button>
              ))}
              {assets.length === 0 && (
                <p className="col-span-full text-sm py-6 text-center" style={{ color: 'var(--admin-text-muted)' }}>
                  Hali fayllar yuklanmagan.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
