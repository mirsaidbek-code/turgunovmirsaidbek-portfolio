'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  ArrowUpRight,
  Code2,
  Download,
  ExternalLink,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  resolveLocalizedText,
  SUPPORTED_LOCALES,
  type Locale,
  type PublicPortfolioResponse,
  type SectionKey,
  type ThemeMode,
} from '@portfolio/shared';
import { apiFetch } from '@/lib/api';
import { ContactForm } from './ContactForm';
import { IconRenderer } from './IconRenderer';
import { TechMarquee } from './TechMarquee';

export function PortfolioShell({
  data,
  locale,
}: {
  data: PublicPortfolioResponse;
  locale: Locale;
}) {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>('hero');
  const spotlightRef = useRef<HTMLDivElement>(null);

  const tr = (key: string, fallback = '') =>
    resolveLocalizedText(data.translations[key], locale) || fallback;

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-site-theme');
    if (current === 'light' || current === 'dark') {
      setTheme(current);
    }

    // Record page view once per session
    try {
      if (!sessionStorage.getItem('portfolio_pv_sent')) {
        sessionStorage.setItem('portfolio_pv_sent', '1');
        void apiFetch('/public/analytics', {
          method: 'POST',
          body: JSON.stringify({ type: 'PAGE_VIEW' }),
        }).catch(() => null);
      }
    } catch {
      // ignore storage errors
    }

    // Scroll progress & Back-to-Top
    const handleScroll = () => {
      const y = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(1, Math.max(0, y / total)) : 0);
      setShowBackToTop(y > 360);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // IntersectionObserver for scroll reveal cards & animated title underlines
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let revealIO: IntersectionObserver | null = null;
    let sectionIO: IntersectionObserver | null = null;

    if (!prefersReduced && 'IntersectionObserver' in window) {
      revealIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealIO?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -4% 0px' },
      );

      document.querySelectorAll('.reveal-card').forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
          el.classList.add('reveal-pending');
          revealIO?.observe(el);
        } else {
          el.classList.add('is-visible');
        }
      });

      document.querySelectorAll('.section-title-accent').forEach((el) => {
        revealIO?.observe(el);
      });

      sectionIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.target.id) {
              setActiveSection(entry.target.id as SectionKey);
            }
          });
        },
        { rootMargin: '-35% 0px -50% 0px' },
      );

      ['hero', 'technologies', 'experience', 'projects', 'services', 'contact'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) sectionIO?.observe(el);
      });
    } else {
      document.querySelectorAll('.section-title-accent, .reveal-card').forEach((el) => {
        el.classList.add('is-visible');
      });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      revealIO?.disconnect();
      sectionIO?.disconnect();
    };
  }, []);

  function handleHeroPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse' || !spotlightRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.transform = `translate3d(${x - 200}px, ${y - 200}px, 0)`;
    spotlightRef.current.style.opacity = '1';
  }

  function handleHeroPointerLeave() {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  }

  function toggleTheme() {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-site-theme', next);
    try {
      localStorage.setItem('portfolio_site_theme', next);
    } catch {
      // ignore
    }
  }

  function trackClick(type: 'PROJECT_CLICK' | 'CV_DOWNLOAD', targetId?: string) {
    void apiFetch('/public/analytics', {
      method: 'POST',
      body: JSON.stringify({ type, targetId }),
    }).catch(() => null);
  }

  const orderedVisibleSections = [...data.sections]
    .filter((s) => s.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const allNavItems: Array<{ href: string; label: string; key: SectionKey }> = [
    { href: '#hero', label: tr('nav.home', 'Bosh sahifa'), key: 'hero' },
    { href: '#technologies', label: tr('nav.technologies', 'Texnologiyalar'), key: 'technologies' },
    { href: '#experience', label: tr('nav.experience', 'Ish joyim'), key: 'experience' },
    { href: '#projects', label: tr('nav.projects', 'Loyihalar'), key: 'projects' },
    { href: '#services', label: tr('nav.services', 'Xizmatlar'), key: 'services' },
    { href: '#contact', label: tr('nav.contact', 'Aloqa'), key: 'contact' },
  ];
  const navItems = allNavItems.filter((item) =>
    orderedVisibleSections.some((s) => s.key === item.key),
  );

  const contactCards = data.contacts.filter((c) => c.showInContact);
  const footerSocials = data.contacts.filter((c) => c.showInFooter);

  function renderSection(key: SectionKey) {
    switch (key) {
      case 'hero':
        return (
          <section
            id="hero"
            key="hero"
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={handleHeroPointerLeave}
            className="relative overflow-hidden py-16 md:py-24 border-b"
            style={{
              backgroundColor: 'var(--site-bg-secondary)',
              borderColor: 'var(--site-border-default)',
            }}
          >
            {/* Ambient animated background orbs */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className="animate-orb absolute -top-28 -left-24 w-96 h-96 rounded-full blur-3xl"
                style={{ backgroundColor: 'var(--site-accent-primary)', opacity: 0.16 }}
              />
              <div
                className="animate-orb-delayed absolute -bottom-24 right-0 w-96 h-96 rounded-full blur-3xl"
                style={{ backgroundColor: 'var(--site-accent-secondary)', opacity: 0.14 }}
              />
              <div
                ref={spotlightRef}
                className="absolute top-0 left-0 w-[400px] h-[400px] rounded-full blur-3xl opacity-0 transition-opacity duration-300"
                style={{
                  background:
                    'radial-gradient(circle, rgba(79,124,255,0.22) 0%, rgba(56,189,248,0.08) 45%, transparent 70%)',
                }}
              />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 flex flex-col items-start gap-5">
                <div className="hero-stagger-1 flex flex-wrap items-center gap-3">
                  <span
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border backdrop-blur-md"
                    style={{
                      backgroundColor: 'var(--site-bg-card)',
                      borderColor: 'var(--site-border-default)',
                      color: 'var(--site-text-primary)',
                    }}
                  >
                    <Code2 className="w-4 h-4" style={{ color: 'var(--site-accent-primary)' }} />
                    <span>{resolveLocalizedText(data.profile.role, locale)}</span>
                  </span>

                  <span
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md"
                    style={{
                      backgroundColor: 'var(--site-bg-primary)',
                      borderColor: 'var(--site-border-default)',
                      color: 'var(--site-text-secondary)',
                    }}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${data.profile.isAvailable ? 'status-dot-pulse' : ''}`}
                      style={{
                        backgroundColor: data.profile.isAvailable ? '#10B981' : '#F59E0B',
                      }}
                    />
                    <span>
                      {resolveLocalizedText(
                        data.profile.isAvailable
                          ? data.profile.statusOpen
                          : data.profile.statusBusy,
                        locale,
                      )}
                    </span>
                  </span>
                </div>

                <div className="hero-stagger-2 flex flex-col gap-2">
                  <p className="text-base md:text-lg font-semibold" style={{ color: 'var(--site-accent-secondary)' }}>
                    {resolveLocalizedText(data.profile.heroIntro, locale)}
                  </p>
                  <h1 className="hero-heading-shimmer text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                    {resolveLocalizedText(data.profile.heroHeading, locale)}
                  </h1>
                </div>

                <p className="hero-stagger-3 text-base md:text-lg max-w-2xl leading-relaxed" style={{ color: 'var(--site-text-secondary)' }}>
                  {resolveLocalizedText(data.profile.heroDescription, locale)}
                </p>

                <div className="hero-stagger-4 flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#projects"
                    className="btn-shine inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm shadow-lg transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
                      color: 'var(--site-on-accent)',
                    }}
                  >
                    <span>{tr('hero.ctaProjects', 'Loyihalarimni ko‘rish')}</span>
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm border transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--site-bg-card)',
                      borderColor: 'var(--site-border-default)',
                      color: 'var(--site-text-primary)',
                    }}
                  >
                    <span>{tr('hero.ctaContact', 'Bog‘lanish')}</span>
                  </a>
                  {data.profile.cvUrl && (
                    <a
                      href={data.profile.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackClick('CV_DOWNLOAD')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm border transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        borderColor: 'var(--site-accent-primary)',
                        color: 'var(--site-accent-primary)',
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>{tr('hero.ctaCv', 'CV')}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="hero-portrait-float relative w-full max-w-sm">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-3 rounded-3xl blur-2xl opacity-35"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
                    }}
                  />
                  <div
                    className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border shadow-2xl flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--site-bg-card)',
                      borderColor: 'var(--site-border-default)',
                    }}
                  >
                    {data.profile.portraitUrl ? (
                      <img
                        src={data.profile.portraitUrl}
                        alt={data.profile.fullName}
                        className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="p-8 text-center flex flex-col items-center gap-4">
                        <div
                          className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-extrabold shadow-xl"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
                            color: 'var(--site-on-accent)',
                          }}
                        >
                          {data.profile.fullName
                            .split(' ')
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                        <p className="font-bold text-lg" style={{ color: 'var(--site-text-primary)' }}>
                          {data.profile.fullName}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'technologies':
        return (
          <section id="technologies" key="technologies" className="py-16 md:py-24 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 md:px-6 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--site-accent-secondary)' }}>
                  {tr('tech.eyebrow', 'TEXNOLOGIK STEK')}
                </span>
                <h2 className="section-title-accent text-3xl md:text-4xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                  {tr('tech.title', 'Texnologiyalar')}
                </h2>
              </div>
              <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--site-text-secondary)' }}>
                {tr('tech.subtitle')}
              </p>
            </div>

            <TechMarquee
              technologies={data.technologies}
              speedSeconds={data.settings.techSliderSpeed}
            />

            {data.profile.vibeBadgeTitle && (
              <div className="max-w-7xl mx-auto px-4 md:px-6 mt-8 flex justify-center">
                <div
                  className="reveal-card inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full border text-sm"
                  style={{
                    backgroundColor: 'var(--site-bg-card)',
                    borderColor: 'var(--site-border-default)',
                  }}
                >
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--site-accent-secondary)' }} />
                  <span className="font-semibold" style={{ color: 'var(--site-text-primary)' }}>
                    {data.profile.vibeBadgeTitle}
                  </span>
                  <span style={{ color: 'var(--site-text-secondary)' }}>
                    {resolveLocalizedText(data.profile.vibeBadgeDesc, locale)}
                  </span>
                </div>
              </div>
            )}
          </section>
        );

      case 'experience':
        return (
          <section
            id="experience"
            key="experience"
            className="py-16 md:py-24 border-y"
            style={{
              backgroundColor: 'var(--site-bg-secondary)',
              borderColor: 'var(--site-border-default)',
            }}
          >
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-10">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--site-accent-secondary)' }}>
                  {tr('experience.eyebrow', 'KARYERA')}
                </span>
                <h2 className="section-title-accent text-3xl md:text-4xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                  {tr('experience.title', 'Ish joyim')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.experiences.map((exp, idx) => (
                  <article
                    key={exp.id}
                    className="reveal-card p-6 rounded-2xl border flex flex-col gap-4 hover:-translate-y-1"
                    style={
                      {
                        backgroundColor: 'var(--site-bg-card)',
                        borderColor: 'var(--site-border-default)',
                        '--reveal-delay': `${(idx % 3) * 90}ms`,
                      } as React.CSSProperties
                    }
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {exp.companyLogoUrl && (
                          <img
                            src={exp.companyLogoUrl}
                            alt={exp.company}
                            className="w-11 h-11 rounded-lg object-contain border p-1"
                            style={{ borderColor: 'var(--site-border-default)' }}
                          />
                        )}
                        <div>
                          <h3 className="text-lg font-bold" style={{ color: 'var(--site-text-primary)' }}>
                            {resolveLocalizedText(exp.role, locale)}
                          </h3>
                          <p className="text-sm font-medium" style={{ color: 'var(--site-accent-secondary)' }}>
                            {exp.company}
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full border shrink-0"
                        style={{
                          backgroundColor: 'var(--site-bg-primary)',
                          borderColor: 'var(--site-border-default)',
                          color: 'var(--site-text-secondary)',
                        }}
                      >
                        {exp.startDate} — {exp.isCurrent ? tr('experience.present', 'Hozirgacha') : exp.endDate || ''}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed" style={{ color: 'var(--site-text-secondary)' }}>
                      {resolveLocalizedText(exp.description, locale)}
                    </p>

                    {exp.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {exp.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2.5 py-1 rounded-full border"
                            style={{
                              backgroundColor: 'var(--site-bg-primary)',
                              borderColor: 'var(--site-border-default)',
                              color: 'var(--site-text-secondary)',
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'projects':
        return (
          <section id="projects" key="projects" className="py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--site-accent-secondary)' }}>
                    {tr('projects.eyebrow', 'PORTFOLIO')}
                  </span>
                  <h2 className="section-title-accent text-3xl md:text-4xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                    {tr('projects.title', 'Loyihalarim')}
                  </h2>
                </div>
                <p className="text-sm md:text-base max-w-md" style={{ color: 'var(--site-text-secondary)' }}>
                  {tr('projects.subtitle')}
                </p>
              </div>

              {data.projects.length === 0 ? (
                <p className="text-center py-8" style={{ color: 'var(--site-text-secondary)' }}>
                  {tr('projects.empty', 'Loyihalar hali qo‘shilmagan.')}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.projects.map((project, idx) => (
                    <article
                      key={project.id}
                      className="reveal-card group rounded-2xl overflow-hidden border flex flex-col justify-between hover:-translate-y-1.5"
                      style={
                        {
                          backgroundColor: 'var(--site-bg-card)',
                          borderColor: 'var(--site-border-default)',
                          '--reveal-delay': `${(idx % 3) * 100}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div>
                        <div className="aspect-video w-full overflow-hidden">
                          {project.imageUrl ? (
                            <img
                              src={project.imageUrl}
                              alt={resolveLocalizedText(project.title, locale)}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div
                              className="w-full h-full flex items-center justify-center p-4 text-center font-bold text-lg text-white transition-transform duration-500 group-hover:scale-105"
                              style={{
                                background:
                                  project.gradient ||
                                  'linear-gradient(135deg, #0B1226 0%, #2563EB 100%)',
                              }}
                            >
                              {resolveLocalizedText(project.title, locale)}
                            </div>
                          )}
                        </div>
                        <div className="p-6 flex flex-col gap-3">
                          <h3 className="text-xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                            {resolveLocalizedText(project.title, locale)}
                          </h3>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--site-text-secondary)' }}>
                            {resolveLocalizedText(project.description, locale)}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-xs px-2.5 py-1 rounded-full border"
                                style={{
                                  backgroundColor: 'var(--site-bg-primary)',
                                  borderColor: 'var(--site-border-default)',
                                  color: 'var(--site-text-secondary)',
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div
                        className="px-6 py-4 border-t flex flex-wrap items-center gap-3"
                        style={{ borderColor: 'var(--site-border-default)' }}
                      >
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackClick('PROJECT_CLICK', project.id)}
                            className="btn-shine inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-transform hover:-translate-y-0.5"
                            style={{
                              background:
                                'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
                              color: 'var(--site-on-accent)',
                            }}
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>{tr('projects.liveDemo', 'Live Demo')}</span>
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => trackClick('PROJECT_CLICK', project.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-transform hover:-translate-y-0.5"
                            style={{
                              borderColor: 'var(--site-border-default)',
                              color: 'var(--site-text-primary)',
                            }}
                          >
                            <Code2 className="w-4 h-4" />
                            <span>{tr('projects.sourceCode', 'GitHub')}</span>
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'services':
        return (
          <section
            id="services"
            key="services"
            className="py-16 md:py-24 border-y"
            style={{
              backgroundColor: 'var(--site-bg-secondary)',
              borderColor: 'var(--site-border-default)',
            }}
          >
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-10">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--site-accent-secondary)' }}>
                  {tr('services.eyebrow', 'XIZMATLAR')}
                </span>
                <h2 className="section-title-accent text-3xl md:text-4xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                  {tr('services.title', 'Xizmatlarim')}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.services.map((service, idx) => (
                  <article
                    key={service.id}
                    className="reveal-card group p-6 rounded-2xl border flex flex-col gap-4 hover:-translate-y-1.5"
                    style={
                      {
                        backgroundColor: 'var(--site-bg-card)',
                        borderColor: 'var(--site-border-default)',
                        '--reveal-delay': `${(idx % 3) * 100}ms`,
                      } as React.CSSProperties
                    }
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: 'var(--site-bg-primary)',
                          borderColor: 'var(--site-border-default)',
                          color: 'var(--site-accent-secondary)',
                        }}
                      >
                        <IconRenderer name={service.icon} className="w-6 h-6" />
                      </div>
                      {service.badge && (
                        <span className="text-xs font-semibold" style={{ color: 'var(--site-text-muted)' }}>
                          {service.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold" style={{ color: 'var(--site-text-primary)' }}>
                      {resolveLocalizedText(service.title, locale)}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--site-text-secondary)' }}>
                      {resolveLocalizedText(service.description, locale)}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'contact':
        return (
          <section id="contact" key="contact" className="py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-10">
              <div className="flex flex-col gap-2 max-w-2xl">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--site-accent-secondary)' }}>
                  {tr('contact.eyebrow', 'ALOQA')}
                </span>
                <h2 className="section-title-accent text-3xl md:text-4xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
                  {tr('contact.title', 'Keling, birgalikda ishlaymiz')}
                </h2>
                <p className="text-sm md:text-base" style={{ color: 'var(--site-text-secondary)' }}>
                  {tr('contact.subtitle')}
                </p>
              </div>

              <div className="reveal-card rounded-2xl">
                <ContactForm
                  labels={{
                    eyebrow: tr('contact.formEyebrow', 'TEZKOR XABAR'),
                    title: tr('contact.formTitle', 'Xabar qoldiring'),
                    desc: tr('contact.formDesc', ''),
                    nameLabel: tr('contact.nameLabel', 'Ismingiz'),
                    contactLabel: tr('contact.contactInputLabel', 'Telegram / Telefon / Email'),
                    subjectLabel: tr('contact.subjectLabel', 'Mavzu'),
                    messageLabel: tr('contact.messageLabel', 'Xabar matni'),
                    sendBtn: tr('contact.sendBtn', 'Yuborish'),
                    sentOk: tr('contact.sentOk', 'Yuborildi!'),
                  }}
                />
              </div>

              {contactCards.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {contactCards.map((c, idx) => (
                    <a
                      key={c.id}
                      href={c.url}
                      target={c.url.startsWith('http') ? '_blank' : undefined}
                      rel={c.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="reveal-card group flex items-center justify-between gap-4 p-5 rounded-xl border hover:-translate-y-1"
                      style={
                        {
                          backgroundColor: 'var(--site-bg-card)',
                          borderColor: 'var(--site-border-default)',
                          '--reveal-delay': `${(idx % 3) * 80}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: 'var(--site-bg-primary)',
                            borderColor: 'var(--site-border-default)',
                            color: 'var(--site-accent-secondary)',
                          }}
                        >
                          <IconRenderer name={c.icon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold capitalize" style={{ color: 'var(--site-text-primary)' }}>
                            {c.type}
                          </p>
                          <p className="text-xs truncate" style={{ color: 'var(--site-text-secondary)' }}>
                            {c.label}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--site-text-muted)' }}
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300"
      style={{
        backgroundColor: 'var(--site-bg-primary)',
        color: 'var(--site-text-primary)',
      }}
    >
      {/* Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
        style={{
          transform: `scaleX(${scrollProgress})`,
          background:
            'linear-gradient(90deg, var(--site-accent-primary), var(--site-accent-secondary))',
        }}
      />

      {/* HEADER */}
      <header
        className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-shadow duration-300"
        style={{
          backgroundColor: 'var(--site-bg-primary)',
          borderColor: 'var(--site-border-default)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-18 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-2.5 shrink-0 group">
            {data.profile.logoUrl ? (
              <img src={data.profile.logoUrl} alt={data.profile.brandName} className="h-9 w-auto object-contain" />
            ) : (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-sm transition-transform duration-200 group-hover:scale-105"
                style={{
                  background:
                    'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
                  color: 'var(--site-on-accent)',
                }}
              >
                {data.profile.brandName.slice(0, 1)}
              </div>
            )}
            <span className="font-extrabold text-lg tracking-tight" style={{ color: 'var(--site-text-primary)' }}>
              {data.profile.brandName}
            </span>
          </a>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`site-nav-link text-sm font-medium transition-colors ${
                  activeSection === item.key ? 'is-active' : ''
                }`}
                style={{ color: 'var(--site-text-secondary)' }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center p-1 rounded-full border"
              style={{
                backgroundColor: 'var(--site-bg-secondary)',
                borderColor: 'var(--site-border-default)',
              }}
            >
              {SUPPORTED_LOCALES.map((lang) => {
                const active = lang === locale;
                return (
                  <Link
                    key={lang}
                    href={`/${lang}`}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--site-accent-primary)',
                            color: 'var(--site-on-accent)',
                          }
                        : { color: 'var(--site-text-secondary)' }
                    }
                  >
                    {lang}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
              style={{
                backgroundColor: 'var(--site-bg-secondary)',
                borderColor: 'var(--site-border-default)',
                color: 'var(--site-text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--site-bg-secondary)',
                borderColor: 'var(--site-border-default)',
                color: 'var(--site-text-primary)',
              }}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="lg:hidden border-t px-4 py-3 flex flex-col gap-2"
            style={{
              backgroundColor: 'var(--site-bg-primary)',
              borderColor: 'var(--site-border-default)',
            }}
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium"
                style={{ color: 'var(--site-text-primary)' }}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* DYNAMIC SECTIONS */}
      <main className="flex-1">
        {orderedVisibleSections.map((sec) => renderSection(sec.key))}
      </main>

      {/* FOOTER (Strictly NO /admin button or link anywhere on the public site) */}
      <footer
        className="border-t py-10"
        style={{
          backgroundColor: 'var(--site-bg-secondary)',
          borderColor: 'var(--site-border-default)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-1 max-w-sm">
              <span className="font-extrabold text-lg" style={{ color: 'var(--site-text-primary)' }}>
                {data.profile.brandName}
              </span>
              <p className="text-sm" style={{ color: 'var(--site-text-secondary)' }}>
                {tr('footer.desc')}
              </p>
            </div>

            <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm transition-opacity hover:opacity-80"
                  style={{ color: 'var(--site-text-secondary)' }}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {footerSocials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target={s.url.startsWith('http') ? '_blank' : undefined}
                  rel={s.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={s.type}
                  className="w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--site-bg-card)',
                    borderColor: 'var(--site-border-default)',
                    color: 'var(--site-text-primary)',
                  }}
                >
                  <IconRenderer name={s.icon} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div
            className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
            style={{
              borderColor: 'var(--site-border-default)',
              color: 'var(--site-text-muted)',
            }}
          >
            <span>
              © {data.settings.footerYear} {data.profile.brandName}. {tr('footer.rightsSuffix')}
            </span>
            <span>{data.settings.footerEdition}</span>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Button */}
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full shadow-xl flex items-center justify-center cursor-pointer transition-all duration-300 ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
        style={{
          background:
            'linear-gradient(135deg, var(--site-accent-primary), var(--site-accent-secondary))',
          color: 'var(--site-on-accent)',
        }}
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  );
}
