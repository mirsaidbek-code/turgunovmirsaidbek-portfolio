'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Eye, FolderKanban, Mail, MousePointerClick } from 'lucide-react';
import type { AnalyticsSummaryDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';

export default function AdminDashboardPage() {
  const { t } = useAdmin();
  const [summary, setSummary] = useState<AnalyticsSummaryDto | null>(null);

  useEffect(() => {
    void apiFetch<AnalyticsSummaryDto>('/admin/analytics/summary')
      .then(setSummary)
      .catch(() => null);
  }, []);

  const cards = [
    { label: 'Jami ko‘rishlar (30 kun)', value: summary?.totalViews ?? 0, icon: Eye },
    { label: 'Loyiha bosilishlari', value: summary?.totalProjectClicks ?? 0, icon: MousePointerClick },
    { label: 'CV yuklanishlari', value: summary?.totalCvDownloads ?? 0, icon: Download },
    { label: 'O‘qilmagan arizalar', value: summary?.unreadMessages ?? 0, icon: Mail },
    { label: 'Jami loyihalar', value: summary?.totalProjects ?? 0, icon: FolderKanban },
  ];

  const maxViews = Math.max(1, ...(summary?.daily.map((d) => d.pageViews) || [1]));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('dashboard')}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="p-4 rounded-2xl border flex flex-col gap-2"
              style={{
                backgroundColor: 'var(--admin-surface)',
                borderColor: 'var(--admin-border)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--admin-text-muted)' }}>
                  {c.label}
                </span>
                <Icon className="w-4 h-4" style={{ color: 'var(--admin-accent)' }} />
              </div>
              <span className="text-2xl font-extrabold">{c.value}</span>
            </div>
          );
        })}
      </div>

      {/* DailyStats Bar Chart */}
      <div
        className="p-5 rounded-2xl border flex flex-col gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <h2 className="font-bold text-base">Kunlik tashriflar (DailyStats)</h2>
        {summary?.daily.length ? (
          <div className="flex items-end gap-2 h-40 overflow-x-auto pb-2">
            {summary.daily.map((d) => (
              <div key={d.date} className="flex flex-col items-center gap-1 min-w-[28px]">
                <div
                  title={`${d.date}: ${d.pageViews}`}
                  className="w-5 rounded-t"
                  style={{
                    height: `${Math.max(6, (d.pageViews / maxViews) * 110)}px`,
                    backgroundColor: 'var(--admin-accent)',
                  }}
                />
                <span className="text-[10px]" style={{ color: 'var(--admin-text-muted)' }}>
                  {d.date.slice(5)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm" style={{ color: 'var(--admin-text-muted)' }}>
            Hozircha statistika yo‘q.
          </p>
        )}
      </div>

      {/* Recent 5 Messages */}
      <div
        className="p-5 rounded-2xl border flex flex-col gap-4"
        style={{ backgroundColor: 'var(--admin-surface)', borderColor: 'var(--admin-border)' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Oxirgi 5 ta ariza</h2>
          <Link
            href="/admin/messages"
            className="text-xs font-semibold"
            style={{ color: 'var(--admin-accent)' }}
          >
            Barchasini ko‘rish →
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {summary?.recentMessages.map((m) => (
            <div
              key={m.id}
              className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2"
              style={{ backgroundColor: 'var(--admin-bg)', borderColor: 'var(--admin-border)' }}
            >
              <div>
                <p className="text-sm font-bold">
                  {m.name}{' '}
                  <span className="font-normal text-xs" style={{ color: 'var(--admin-text-muted)' }}>
                    ({m.contact})
                  </span>
                </p>
                <p className="text-xs line-clamp-1" style={{ color: 'var(--admin-text-muted)' }}>
                  {m.body}
                </p>
              </div>
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: 'var(--admin-surface-alt)' }}
              >
                {m.status}
              </span>
            </div>
          ))}
          {!summary?.recentMessages.length && (
            <p className="text-sm" style={{ color: 'var(--admin-text-muted)' }}>
              Hozircha arizalar yo‘q.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
