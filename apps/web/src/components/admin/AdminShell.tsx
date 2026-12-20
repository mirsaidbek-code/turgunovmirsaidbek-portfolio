'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Briefcase,
  Cpu,
  FolderKanban,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Moon,
  Palette,
  Phone,
  Settings,
  Sun,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { SUPPORTED_LOCALES } from '@portfolio/shared';
import { useAdmin } from './AdminContext';

const NAV_ITEMS = [
  { href: '/admin', key: 'dashboard', icon: LayoutDashboard },
  { href: '/admin/profile', key: 'profile', icon: User },
  { href: '/admin/technologies', key: 'technologies', icon: Cpu },
  { href: '/admin/experience', key: 'experience', icon: Briefcase },
  { href: '/admin/projects', key: 'projects', icon: FolderKanban },
  { href: '/admin/services', key: 'services', icon: Wrench },
  { href: '/admin/contacts', key: 'contacts', icon: Phone },
  { href: '/admin/messages', key: 'messages', icon: Mail },
  { href: '/admin/media', key: 'media', icon: ImageIcon },
  { href: '/admin/translations', key: 'translations', icon: Languages },
  { href: '/admin/sections', key: 'sections', icon: Layers },
  { href: '/admin/theme', key: 'theme', icon: Palette },
  { href: '/admin/settings', key: 'settings', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, locale, setLocale, theme, toggleTheme, t, logout } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--admin-surface)',
          borderColor: 'var(--admin-border)',
        }}
      >
        <div
          className="h-16 px-5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--admin-border)' }}
        >
          <span className="font-extrabold text-base tracking-tight">PORTFOLIO ADMIN</span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={
                  active
                    ? { backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }
                    : { color: 'var(--admin-text-muted)' }
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t(item.key)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t" style={{ borderColor: 'var(--admin-border)' }}>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border cursor-pointer"
            style={{ borderColor: 'var(--admin-border)', color: 'var(--admin-danger)' }}
          >
            <LogOut className="w-4 h-4" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="h-16 px-4 md:px-6 border-b flex items-center justify-between gap-4 sticky top-0 z-30"
          style={{
            backgroundColor: 'var(--admin-surface)',
            borderColor: 'var(--admin-border)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--admin-border)' }}
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold">{user.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex items-center p-0.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--admin-surface-alt)',
                borderColor: 'var(--admin-border)',
              }}
            >
              {SUPPORTED_LOCALES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className="px-2 py-1 rounded text-xs font-bold uppercase cursor-pointer"
                  style={
                    locale === lang
                      ? { backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }
                      : { color: 'var(--admin-text-muted)' }
                  }
                >
                  {lang}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle admin theme"
              className="w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--admin-border)' }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* First-login temporary password warning banner */}
        {user.mustChangePassword && (
          <div
            role="alert"
            className="px-4 md:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 text-sm"
            style={{
              backgroundColor: 'rgba(217, 119, 6, 0.15)',
              borderColor: 'var(--admin-warning)',
              color: 'var(--admin-text)',
            }}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: 'var(--admin-warning)' }} />
              <span>{t('passwordWarning')}</span>
            </div>
            <Link
              href="/admin/settings"
              className="px-3 py-1 rounded-lg text-xs font-bold"
              style={{ backgroundColor: 'var(--admin-warning)', color: '#FFFFFF' }}
            >
              {t('changeNow')}
            </Link>
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
