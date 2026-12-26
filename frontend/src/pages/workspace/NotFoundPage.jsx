import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui';
import { LinkPulseLogo } from '../../components/LinkPulseLogo';

/**
 * Friendly 404 Not Found page matching the LinkPulse architectural design.
 */
export function NotFoundPage() {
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
          <path
            d="M 20 60 L 62 60 L 76 32 L 96 86 L 114 52 L 130 60"
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 134 60 L 200 60"
            fill="none"
            stroke="var(--color-border-strong)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <circle cx="130" cy="60" r="6" fill="var(--color-pulse)" stroke="var(--color-ink)" strokeWidth="2" />
        </svg>

        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
          404 // Page Not Found
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-2">
          We lost this signal.
        </h1>
        <p className="text-sm text-muted mt-3 leading-relaxed">
          The page you are looking for may have moved, expired, or never existed.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="pulse" size="lg">
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/">
            <Button variant="secondary" size="lg">
              Back to Home
            </Button>
          </Link>
        </div>
      </main>

      <div className="mx-auto w-full max-w-[1440px] text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        LinkPulse // Route Unresolved
      </div>
    </div>
  );
}
