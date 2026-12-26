import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui';
import { LinkPulseLogo } from '../../components/LinkPulseLogo';

/**
 * Public 410 Gone page for links that have expired or hit their click limit.
 */
export function ExpiredPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink bg-arch-grid flex flex-col justify-between px-5 py-8 md:px-10">
      <div className="mx-auto w-full max-w-[1440px]">
        <Link to="/" aria-label="LinkPulse home">
          <LinkPulseLogo variant="dark" className="text-2xl" />
        </Link>
      </div>

      <main className="mx-auto w-full max-w-lg my-12 bg-surface border border-border p-8 md:p-10 text-center">
        {/* Custom editorial illustration */}
        <svg
          viewBox="0 0 220 120"
          className="mx-auto w-48 h-auto mb-6"
          aria-hidden="true"
        >
          <circle cx="110" cy="60" r="46" fill="var(--color-surface-muted)" stroke="var(--color-border-strong)" strokeWidth="1.5" strokeDasharray="5 5" />
          <circle cx="110" cy="60" r="30" fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="2" />
          <line x1="110" y1="60" x2="110" y2="42" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="110" y1="60" x2="124" y2="68" stroke="var(--color-warning)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="110" cy="60" r="3.5" fill="var(--color-ink)" />
          <line x1="42" y1="60" x2="64" y2="60" stroke="var(--color-border-strong)" strokeWidth="1.5" />
          <line x1="156" y1="60" x2="178" y2="60" stroke="var(--color-border-strong)" strokeWidth="1.5" />
          <circle cx="152" cy="28" r="7" fill="var(--color-warning-bg)" stroke="var(--color-warning)" strokeWidth="1.5" />
        </svg>

        <p className="font-mono text-xs uppercase tracking-[0.18em] text-warning font-semibold">
          410 // Link Gone
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-2">
          This link has expired or reached its click limit.
        </h1>
        <p className="text-sm text-muted mt-3 leading-relaxed">
          The owner set an expiry rule on this short link, so it can no longer redirect visitors.
        </p>

        <div className="mt-7">
          <Link to="/">
            <Button variant="pulse" size="lg">
              Go to LinkPulse
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>

      <div className="mx-auto w-full max-w-[1440px] text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        LinkPulse // Signal Stopped
      </div>
    </div>
  );
}
