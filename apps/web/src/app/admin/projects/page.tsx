'use client';

import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { resolveLocalizedText, type LocalizedText, type ProjectDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

export default function AdminProjectsPage() {
  const { t, locale } = useAdmin();
  const [items, setItems] = useState<ProjectDto[]>([]);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [description, setDescription] = useState<LocalizedText>({ uz: '', ru: '', en: '' });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [tagsText, setTagsText] = useState('');

  async function load() {
    setItems(await apiFetch<ProjectDto[]>('/admin/projects'));
  }
  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch('/admin/projects', {
      method: 'POST',
      body: JSON.stringify({
        slug: slug || `project-${Date.now()}`,
        title,
        description,
        imageUrl,
        liveUrl: liveUrl || null,
        githubUrl: githubUrl || null,
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    setSlug('');
    setTitle({ uz: '', ru: '', en: '' });
    setDescription({ uz: '', ru: '', en: '' });
    setImageUrl(null);
    setLiveUrl('');
    setGithubUrl('');
    setTagsText('');
    await load();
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
    await load();
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('projects')}</h1>

      <form
        onSubmit={handleCreate}
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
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
                /{item.slug} • {item.viewsCount} ko‘rishlar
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
