'use client';

import type { TechnologyDto } from '@portfolio/shared';
import { IconRenderer } from './IconRenderer';

function TechIcon({ tech }: { tech: TechnologyDto }) {
  if (tech.iconType === 'image' && tech.iconValue) {
    return (
      <img
        src={tech.iconValue}
        alt={tech.name}
        className="w-6 h-6 object-contain shrink-0"
        loading="lazy"
      />
    );
  }
  if (tech.iconType === 'svg' && tech.iconValue) {
    // Render sanitized SVG strictly via <img> data URI to guarantee zero XSS execution
    const encoded = encodeURIComponent(tech.iconValue);
    return (
      <img
        src={`data:image/svg+xml;charset=utf-8,${encoded}`}
        alt={tech.name}
        className="w-6 h-6 object-contain shrink-0"
        loading="lazy"
      />
    );
  }
  return (
    <span style={{ color: 'var(--site-accent-primary)' }}>
      <IconRenderer name={tech.iconValue} className="w-6 h-6 shrink-0" />
    </span>
  );
}

export function TechMarquee({
  technologies,
  speedSeconds = 36,
}: {
  technologies: TechnologyDto[];
  speedSeconds?: number;
}) {
  if (!technologies.length) return null;

  const renderGroup = (isClone: boolean) => (
    <div
      className="flex items-center gap-4 pr-4"
      aria-hidden={isClone ? 'true' : undefined}
    >
      {technologies.map((tech) => (
        <div
          key={`${isClone ? 'clone-' : ''}${tech.id}`}
          className="flex items-center gap-3 px-5 py-3 rounded-xl border transition-transform duration-200 hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--site-bg-card)',
            borderColor: 'var(--site-border-default)',
            color: 'var(--site-text-primary)',
          }}
        >
          <TechIcon tech={tech} />
          <span className="font-semibold text-sm sm:text-base whitespace-nowrap">
            {tech.name}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="tech-marquee-wrapper relative w-full overflow-hidden py-3"
      style={{ '--marquee-duration': `${Math.max(10, speedSeconds)}s` } as React.CSSProperties}
    >
      <div className="tech-marquee-track">
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
}
