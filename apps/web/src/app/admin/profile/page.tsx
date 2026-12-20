'use client';

import { useEffect, useState } from 'react';
import type { ProfileDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

export default function AdminProfilePage() {
  const { t } = useAdmin();
  const [profile, setProfile] = useState<ProfileDto | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void apiFetch<ProfileDto>('/admin/profile').then(setProfile).catch(() => null);
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setNotice(null);
    try {
      const updated = await apiFetch<ProfileDto>('/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      setProfile(updated);
      setNotice(t('saved'));
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return <p className="text-sm">Loading...</p>;

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('profile')}</h1>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          {saving ? '...' : t('save')}
        </button>
      </div>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <div
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold">Brend nomi</label>
          <input
            type="text"
            value={profile.brandName}
            onChange={(e) => setProfile({ ...profile, brandName: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold">To‘liq ism</label>
          <input
            type="text"
            value={profile.fullName}
            onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer md:col-span-2">
          <input
            type="checkbox"
            checked={profile.isAvailable}
            onChange={(e) => setProfile({ ...profile, isAvailable: e.target.checked })}
          />
          <span>Loyihalar uchun ochiq (Available)</span>
        </label>

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
          <ImageUpload
            label="Logo rasmi"
            value={profile.logoUrl}
            onChange={(url) => setProfile({ ...profile, logoUrl: url })}
          />
          <ImageUpload
            label="Portret rasmi"
            value={profile.portraitUrl}
            onChange={(url) => setProfile({ ...profile, portraitUrl: url })}
          />
          <ImageUpload
            label="CV (PDF)"
            accept=".pdf,application/pdf"
            value={profile.cvUrl}
            onChange={(url) => setProfile({ ...profile, cvUrl: url })}
          />
        </div>
      </div>

      <div
        className="p-5 rounded-2xl border grid grid-cols-1 md:grid-cols-2 gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <MultilingualInput
          label="Rol / Yo‘nalish"
          value={profile.role}
          onChange={(role) => setProfile({ ...profile, role })}
        />
        <MultilingualInput
          label="Hero Salomlashuv"
          value={profile.heroIntro}
          onChange={(heroIntro) => setProfile({ ...profile, heroIntro })}
        />
        <MultilingualInput
          label="Hero Asosiy Sarlavha"
          value={profile.heroHeading}
          onChange={(heroHeading) => setProfile({ ...profile, heroHeading })}
        />
        <MultilingualInput
          label="Hero Tavsif"
          multiline
          value={profile.heroDescription}
          onChange={(heroDescription) => setProfile({ ...profile, heroDescription })}
        />
        <MultilingualInput
          label="Status (Ochiq)"
          value={profile.statusOpen}
          onChange={(statusOpen) => setProfile({ ...profile, statusOpen })}
        />
        <MultilingualInput
          label="Status (Band)"
          value={profile.statusBusy}
          onChange={(statusBusy) => setProfile({ ...profile, statusBusy })}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold">Vibe Badge nomi</label>
          <input
            type="text"
            value={profile.vibeBadgeTitle}
            onChange={(e) => setProfile({ ...profile, vibeBadgeTitle: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>
        <MultilingualInput
          label="Vibe Badge tavsifi"
          value={profile.vibeBadgeDesc}
          onChange={(vibeBadgeDesc) => setProfile({ ...profile, vibeBadgeDesc })}
        />
      </div>
    </form>
  );
}
