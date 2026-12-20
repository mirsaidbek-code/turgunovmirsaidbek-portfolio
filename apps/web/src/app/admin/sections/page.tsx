'use client';

import { useEffect, useState } from 'react';
import type { SectionConfigDto } from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { useAdmin } from '@/components/admin/AdminContext';
import { DragSortList } from '@/components/admin/DragSortList';

export default function AdminSectionsPage() {
  const { t } = useAdmin();
  const [sections, setSections] = useState<SectionConfigDto[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void apiFetch<SectionConfigDto[]>('/admin/sections').then(setSections).catch(() => null);
  }, []);

  async function persist(next: SectionConfigDto[]) {
    setSections(next);
    const updated = await apiFetch<SectionConfigDto[]>('/admin/sections', {
      method: 'PUT',
      body: JSON.stringify({
        items: next.map((s, i) => ({ key: s.key, isVisible: s.isVisible, sortOrder: i })),
      }),
    });
    setSections(updated);
    setNotice(t('saved'));
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t('sections')}</h1>
      {notice && (
        <p className="text-sm font-medium" style={{ color: 'var(--admin-success)' }}>
          {notice}
        </p>
      )}
      <DragSortList
        items={sections}
        onReorder={(next) => void persist(next)}
        renderItem={(sec) => (
          <div className="flex items-center justify-between gap-4">
            <span className="font-bold text-sm uppercase">{sec.key}</span>
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={sec.isVisible}
                onChange={() =>
                  void persist(
                    sections.map((s) =>
                      s.id === sec.id ? { ...s, isVisible: !s.isVisible } : s,
                    ),
                  )
                }
              />
              <span>{sec.isVisible ? 'Ko‘rinadi' : 'Yashirin'}</span>
            </label>
          </div>
        )}
      />
    </div>
  );
}
