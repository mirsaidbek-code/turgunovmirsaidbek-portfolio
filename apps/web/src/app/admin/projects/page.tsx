'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { resolveLocalizedText, type LocalizedText, type ProjectDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

export default function AdminProjectsPage() {
  const { t, locale } = useAdmin();
  const [items, setItems] = useState<ProjectDto[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setItems(await apiFetch<ProjectDto[]>('/admin/projects'));
  }
  useEffect(() => {
    void load();
  }, []);

  function resetForm() {
    setEditingId(null);
    setSlug('');
    setTitle({ uz: '', ru: '', en: '' });
    setDescription({ uz: '', ru: '', en: '' });
    setImageUrl(null);
    setLiveUrl('');
    setGithubUrl('');
    setTagsText('');
  }

  function startEdit(item: ProjectDto) {
    setEditingId(item.id);
    setSlug(item.slug);
    setTitle({
      uz: item.title?.uz ?? '',
      ru: item.title?.ru ?? '',
      en: item.title?.en ?? '',
    });
    setDescription({
      uz: item.description?.uz ?? '',
      ru: item.description?.ru ?? '',
      en: item.description?.en ?? '',
    });
    setImageUrl(item.imageUrl ?? null);
    setLiveUrl(item.liveUrl ?? '');
    setGithubUrl(item.githubUrl ?? '');
    setTagsText((item.tags || []).join(', '));
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload = {
        slug: slug.trim() || `project-${Date.now()}`,
        title,
        description,
        imageUrl,
        liveUrl: liveUrl.trim() || null,
        githubUrl: githubUrl.trim() || null,
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await apiFetch(`/admin/projects/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice(t('saved'));
      } else {
        await apiFetch('/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice('Loyiha qo‘shildi!');
      }

      resetForm();
      await load();
    } catch (err) {
      setNotice((err as Error).message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  }

  async function handleReorder(next: ProjectDto[]) {
    setItems(next);
    await apiFetch('/admin/projects/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ items: next.map((x, i) => ({ id: x.id, sortOrder: i })) }),
    });
  }

  async function toggleVisible(item: ProjectDto) {
    await apiFetch(`/admin/projects/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible: !item.isVisible }),
    });
    await load();
  }

  async function remove(id: string) {
    await apiFetch(`/admin/projects/${id}`, { method: 'DELETE' });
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
        <h1 className="text-2xl font-bold">{t('projects')}</h1>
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
            Loyihani tahrirlash rejimi (/{slug})
          </div>
        )}
        <input
          type="text"
          required
          placeholder="Slug (masalan: e-commerce-app)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="Teglar (Next.js, NestJS, PostgreSQL)"
          value={tagsText}
          onChange={(e) => setTagsText(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <MultilingualInput label="Loyiha nomi" value={title} onChange={setTitle} />
        <MultilingualInput label="Loyiha tavsifi" multiline value={description} onChange={setDescription} />
        <input
          type="url"
          placeholder="Live Demo URL (https://...)"
          value={liveUrl}
          onChange={(e) => setLiveUrl(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <input
          type="url"
          placeholder="GitHub URL (https://github.com/...)"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
          style={inputStyle}
        />
        <div className="md:col-span-2">
          <ImageUpload label="Loyiha rasmi (Cover)" value={imageUrl} onChange={setImageUrl} />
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
              <p className="font-bold text-sm truncate">{resolveLocalizedText(item.title, locale)}</p>
              <p className="text-xs truncate" style={{ color: 'var(--admin-text-muted)' }}>
                /{item.slug} {item.liveUrl ? `• ${item.liveUrl}` : ''} • {item.viewsCount} ko‘rishlar
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(item)}
                aria-label="Edit project"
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
                aria-label="Delete project"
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
