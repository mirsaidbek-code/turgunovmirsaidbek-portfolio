'use client';

import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import type { SiteSettingsPublicDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { MultilingualInput } from '@/components/admin/MultilingualInput';

interface SettingsResponse {
  settings: SiteSettingsPublicDto;
  integrations: Record<string, { isConfigured: boolean; masked: string | null }>;
}

export default function AdminSettingsPage() {
  const { t, refreshUser } = useAdmin();
  const [data, setData] = useState<SettingsResponse | null>(null);
  const [secrets, setSecrets] = useState({
    telegramBotToken: '',
    telegramChatId: '',
    smtpHost: '',
    smtpPort: '',
    smtpUser: '',
    smtpPass: '',
    notificationEmail: '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [notice, setNotice] = useState<string | null>(null);

  async function load() {
    setData(await apiFetch<SettingsResponse>('/admin/settings'));
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!data) return;
    setNotice(null);
    const updated = await apiFetch<SettingsResponse>('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ ...data.settings, ...secrets }),
    });
    setData(updated);
    setSecrets({
      telegramBotToken: '',
      telegramChatId: '',
      smtpHost: '',
      smtpPort: '',
      smtpUser: '',
      smtpPass: '',
      notificationEmail: '',
    });
    setNotice(t('saved'));
  }

  async function testNotification() {
    const res = await apiFetch<{ telegramSent: boolean; emailSent: boolean; notificationError: string | null }>(
      '/admin/settings/test-notification',
      { method: 'POST' },
    );
    setNotice(
      `Test natijasi — Telegram: ${res.telegramSent ? 'OK' : 'Xato'}, Email: ${res.emailSent ? 'OK' : 'Xato'} ${res.notificationError || ''}`,
    );
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    try {
      await apiFetch('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify(passwords),
      });
      setPasswords({ currentPassword: '', newPassword: '' });
      await refreshUser();
      setNotice('Parol muvaffaqiyatli o‘zgartirildi!');
    } catch (err) {
      setNotice((err as Error).message);
    }
  }

  if (!data) return <p className="text-sm">Loading...</p>;

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--admin-bg)',
    borderColor: 'var(--admin-border)',
    color: 'var(--admin-text)',
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('settings')}</h1>

      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}

      <form
        onSubmit={saveSettings}
        className="p-5 rounded-2xl border flex flex-col gap-5"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">SEO, Footer va Bildirishnomalar</h2>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            {t('save')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MultilingualInput
            label="SEO Title"
            value={data.settings.seoTitle}
            onChange={(seoTitle) => setData({ ...data, settings: { ...data.settings, seoTitle } })}
          />
          <MultilingualInput
            label="SEO Description"
            multiline
            value={data.settings.seoDescription}
            onChange={(seoDescription) =>
              setData({ ...data, settings: { ...data.settings, seoDescription } })
            }
          />
          <ImageUpload
            label="OG Image"
            value={data.settings.ogImageUrl}
            onChange={(ogImageUrl) => setData({ ...data, settings: { ...data.settings, ogImageUrl } })}
          />
          <ImageUpload
            label="Favicon"
            value={data.settings.faviconUrl}
            onChange={(faviconUrl) => setData({ ...data, settings: { ...data.settings, faviconUrl } })}
          />
          <input
            type="text"
            placeholder="Footer yili (2026)"
            value={data.settings.footerYear}
            onChange={(e) => setData({ ...data, settings: { ...data.settings, footerYear: e.target.value } })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
          <input
            type="number"
            min={10}
            max={120}
            placeholder="Slider tezligi (soniya)"
            value={data.settings.techSliderSpeed}
            onChange={(e) =>
              setData({
                ...data,
                settings: { ...data.settings, techSliderSpeed: Number(e.target.value) || 36 },
              })
            }
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>

        <div className="pt-4 border-t flex flex-col gap-3" style={{ borderColor: 'var(--admin-border)' }}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">Telegram Bot & Email (AES-256-GCM shifrlangan)</h3>
            <button
              type="button"
              onClick={testNotification}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer"
              style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-accent)' }}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Test yuborish</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="password"
              placeholder={`Telegram Bot Token (${data.integrations.TELEGRAM_BOT_TOKEN?.isConfigured ? `Sozlangan: ${data.integrations.TELEGRAM_BOT_TOKEN.masked}` : 'Kiritilmagan'})`}
              value={secrets.telegramBotToken}
              onChange={(e) => setSecrets({ ...secrets, telegramBotToken: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder={`Telegram Chat ID (${data.integrations.TELEGRAM_CHAT_ID?.isConfigured ? 'Sozlangan' : 'Kiritilmagan'})`}
              value={secrets.telegramChatId}
              onChange={(e) => setSecrets({ ...secrets, telegramChatId: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder={`SMTP Host (${data.integrations.SMTP_HOST?.isConfigured ? 'Sozlangan' : 'smtp.gmail.com'})`}
              value={secrets.smtpHost}
              onChange={(e) => setSecrets({ ...secrets, smtpHost: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="SMTP Port (587)"
              value={secrets.smtpPort}
              onChange={(e) => setSecrets({ ...secrets, smtpPort: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="SMTP User"
              value={secrets.smtpUser}
              onChange={(e) => setSecrets({ ...secrets, smtpUser: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="password"
              placeholder={`SMTP Password (${data.integrations.SMTP_PASS?.isConfigured ? 'Sozlangan' : 'Kiritilmagan'})`}
              value={secrets.smtpPass}
              onChange={(e) => setSecrets({ ...secrets, smtpPass: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
            <input
              type="email"
              placeholder="Qabul qiluvchi Email"
              value={secrets.notificationEmail}
              onChange={(e) => setSecrets({ ...secrets, notificationEmail: e.target.value })}
              className="md:col-span-2 rounded-lg border px-3 py-2 text-sm"
              style={inputStyle}
            />
          </div>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={changePassword}
        className="p-5 rounded-2xl border flex flex-col gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <h2 className="font-bold text-base">Admin parolini o‘zgartirish</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="password"
            required
            placeholder="Joriy parol (vaqtinchalik: admin)"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Yangi parol (kamida 8 belgi)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="rounded-lg border px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer self-start"
          style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
        >
          Parolni yangilash
        </button>
      </form>
    </div>
  );
}
