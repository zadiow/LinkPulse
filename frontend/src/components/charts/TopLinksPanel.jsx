import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, SkeletonRows } from '../ui';
import { formatNumber, formatShortUrl } from '../../lib/formatters';

/**
 * Ranked list of top-performing links with mini horizontal bars.
 */
export function TopLinksPanel({ links = [], loading = false }) {
  const maxClicks = Math.max(1, ...links.map((l) => l.clicks || 0));

  return (
    <Card>
      <CardHeader title="Top links" subtitle="Highest click volume in range" />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : links.length === 0 ? (
        <p className="text-sm text-muted py-4">No link activity yet.</p>
      ) : (
        <ul className="space-y-3.5">
          {links.map((link, idx) => {
            const pct = Math.round(((link.clicks || 0) / maxClicks) * 100);
            return (
              <li key={link.id}>
                <div className="flex items-center justify-between gap-2 text-sm mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] text-muted w-4 shrink-0">
                      {idx + 1}.
                    </span>
                    <Link
                      to={`/links/${encodeURIComponent(link.id)}`}
                      className="font-mono font-semibold text-ink hover:underline underline-offset-4 truncate"
                    >
                      {formatShortUrl(link.alias)}
                    </Link>
                  </div>
                  <span className="font-mono text-xs text-ink tabular-nums shrink-0">
                    {formatNumber(link.clicks)}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted overflow-hidden ml-6">
                  <div
                    className="h-full bg-pulse border-r border-ink/30 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
