'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';

export function DragSortList<T extends { id: string }>({
  items,
  onReorder,
  renderItem,
}: {
  items: T[];
  onReorder: (nextItems: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const copy = [...items];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onReorder(copy);
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, idx) => (
        <div
          key={item.id}
          draggable
          onDragStart={() => setDragIndex(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragIndex !== null) move(dragIndex, idx);
            setDragIndex(null);
          }}
          className="flex items-center gap-3 p-3 rounded-xl border"
          style={{
            backgroundColor: 'var(--admin-surface)',
            borderColor: 'var(--admin-border)',
          }}
        >
          <div className="flex flex-col items-center gap-0.5 shrink-0" style={{ color: 'var(--admin-text-muted)' }}>
            <GripVertical className="w-4 h-4 cursor-grab" />
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => move(idx, idx - 1)}
                disabled={idx === 0}
                aria-label="Move up"
                className="p-0.5 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, idx + 1)}
                disabled={idx === items.length - 1}
                aria-label="Move down"
                className="p-0.5 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-w-0">{renderItem(item, idx)}</div>
        </div>
      ))}
    </div>
  );
}
