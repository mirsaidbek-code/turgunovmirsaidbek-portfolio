'use client';

export function ColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div
      className="flex items-center justify-between gap-3 p-3 rounded-xl border"
      style={{
        backgroundColor: 'var(--admin-bg)',
        borderColor: 'var(--admin-border)',
      }}
    >
      <span className="text-xs font-mono truncate" style={{ color: 'var(--admin-text)' }}>
        {label}
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#3B82F6'}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-24 rounded-lg border px-2 py-1 text-xs font-mono outline-none"
          style={{
            backgroundColor: 'var(--admin-surface)',
            borderColor: 'var(--admin-border)',
            color: 'var(--admin-text)',
          }}
        />
      </div>
    </div>
  );
}
