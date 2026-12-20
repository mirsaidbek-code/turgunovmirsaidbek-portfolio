'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { t, refreshUser } = useAdmin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      await refreshUser();
      router.replace('/admin');
    } catch (err) {
      setError((err as Error).message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div
        className="w-full max-w-md rounded-2xl border p-8 flex flex-col gap-6"
        style={{
          backgroundColor: 'var(--admin-surface)',
          borderColor: 'var(--admin-border)',
        }}
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">{t('loginTitle')}</h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-username" className="text-xs font-semibold">
              {t('username')}
            </label>
            <input
              id="admin-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="rounded-lg border px-3.5 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--admin-bg)',
                borderColor: 'var(--admin-border)',
                color: 'var(--admin-text)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="text-xs font-semibold">
              {t('password')}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-lg border px-3.5 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--admin-bg)',
                borderColor: 'var(--admin-border)',
                color: 'var(--admin-text)',
              }}
            />
          </div>

          {error && (
            <p className="text-xs font-medium" style={{ color: 'var(--admin-danger)' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: 'var(--admin-accent)', color: 'var(--admin-on-accent)' }}
          >
            {loading ? '...' : t('signIn')}
          </button>
        </form>
      </div>
    </div>
  );
}
