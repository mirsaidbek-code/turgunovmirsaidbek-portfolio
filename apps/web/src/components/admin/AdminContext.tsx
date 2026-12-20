'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { Locale, ThemeMode } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { ADMIN_DICT } from './admin-i18n';

export interface AdminUserInfo {
  id: string;
  username: string;
  name: string;
  mustChangePassword: boolean;
}

interface AdminContextValue {
  user: AdminUserInfo | null;
  loading: boolean;
  locale: Locale;
  setLocale: (lang: Locale) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  t: (key: string) => string;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [locale, setLocaleState] = useState<Locale>('uz');
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('admin_ui_lang') as Locale | null;
      if (savedLang === 'uz' || savedLang === 'ru' || savedLang === 'en') {
        setLocaleState(savedLang);
      }
      const savedTheme = localStorage.getItem('admin_ui_theme') as ThemeMode | null;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      }
    } catch {
      // ignore
    }
  }, []);

  async function refreshUser() {
    try {
      const me = await apiFetch<AdminUserInfo>('/auth/me');
      setUser(me);
    } catch {
      setUser(null);
      if (pathname !== '/admin/login') {
        router.replace('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  function setLocale(lang: Locale) {
    setLocaleState(lang);
    try {
      localStorage.setItem('admin_ui_lang', lang);
    } catch {
      // ignore
    }
  }

  function toggleTheme() {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('admin_ui_theme', next);
    } catch {
      // ignore
    }
  }

  async function logout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => null);
    setUser(null);
    router.replace('/admin/login');
  }

  const t = (key: string) => ADMIN_DICT[locale][key] || ADMIN_DICT.uz[key] || key;

  return (
    <AdminContext.Provider
      value={{ user, loading, locale, setLocale, theme, toggleTheme, t, refreshUser, logout }}
    >
      <div
        data-admin-theme={theme}
        className="min-h-screen transition-colors"
        style={{ backgroundColor: 'var(--admin-bg)', color: 'var(--admin-text)' }}
      >
        {children}
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
