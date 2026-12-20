'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ContactFormLabels {
  eyebrow: string;
  title: string;
  desc: string;
  nameLabel: string;
  contactLabel: string;
  subjectLabel: string;
  messageLabel: string;
  sendBtn: string;
  sentOk: string;
}

export function ContactForm({ labels }: { labels: ContactFormLabels }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch('/public/messages', {
        method: 'POST',
        body: JSON.stringify({ name, contact, subject, body, website }),
      });
      setName('');
      setContact('');
      setSubject('');
      setBody('');
      setFeedback({ type: 'ok', text: labels.sentOk });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: (err as Error).message || 'Failed to send message',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--site-bg-primary)',
    borderColor: 'var(--site-border-default)',
    color: 'var(--site-text-primary)',
  };

  return (
    <div
      className="p-6 md:p-8 rounded-2xl border"
      style={{
        backgroundColor: 'var(--site-bg-card)',
        borderColor: 'var(--site-border-default)',
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col gap-2">
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--site-accent-primary)' }}
          >
            {labels.eyebrow}
          </span>
          <h3 className="text-2xl font-bold" style={{ color: 'var(--site-text-primary)' }}>
            {labels.title}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--site-text-secondary)' }}>
            {labels.desc}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Anti-spam honeypot (hidden from humans) */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="cf-name" className="text-xs font-medium" style={{ color: 'var(--site-text-primary)' }}>
              {labels.nameLabel} *
            </label>
            <input
              id="cf-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ali Valiyev"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="cf-contact" className="text-xs font-medium" style={{ color: 'var(--site-text-primary)' }}>
              {labels.contactLabel} *
            </label>
            <input
              id="cf-contact"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="@username / +998..."
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="cf-subject" className="text-xs font-medium" style={{ color: 'var(--site-text-primary)' }}>
              {labels.subjectLabel}
            </label>
            <input
              id="cf-subject"
              type="text"
              maxLength={150}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Web-sayt / Telegram bot..."
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="cf-body" className="text-xs font-medium" style={{ color: 'var(--site-text-primary)' }}>
              {labels.messageLabel} *
            </label>
            <textarea
              id="cf-body"
              rows={4}
              required
              minLength={5}
              maxLength={2000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2 resize-y"
              style={inputStyle}
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p
              role="status"
              aria-live="polite"
              className="text-sm font-medium min-h-[20px]"
              style={{
                color: feedback?.type === 'err' ? '#EF4444' : '#10B981',
              }}
            >
              {feedback?.text || ''}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-sm transition-opacity disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: 'var(--site-accent-primary)',
                color: 'var(--site-on-accent)',
              }}
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? '...' : labels.sendBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
