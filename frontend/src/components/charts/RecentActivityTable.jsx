import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, SkeletonRows } from '../ui';
import { formatRelativeTime, formatShortUrl } from '../../lib/formatters';

/**
 * Scrollable table showing the last 10 click events.
 */
export function RecentActivityTable({ clicks = [], loading = false, showLinkColumn = true }) {
  return (
    <Card padded={false}>
      <div className="p-5 pb-3">
        <CardHeader
          title="Recent activity"
          subtitle="Last 10 tracked clicks"
          className="mb-0"
        />
      </div>

      {loading ? (
        <div className="p-5 pt-0">
          <SkeletonRows rows={5} />
        </div>
      ) : clicks.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-muted">No recent clicks recorded.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="border-y border-border bg-surface-muted/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="py-3 px-5">Time</th>
                {showLinkColumn && <th className="py-3 px-4">Link</th>}
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4">Browser</th>
                {!showLinkColumn && <th className="py-3 px-4">Referrer</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {clicks.map((click) => (
                <tr key={click.id} className="hover:bg-surface-muted/35 transition-colors">
                  <td className="py-3 px-5 font-mono text-xs text-muted whitespace-nowrap">
                    {formatRelativeTime(click.timestamp)}
                  </td>
                  {showLinkColumn && (
                    <td className="py-3 px-4">
                      <Link
                        to={`/links/${encodeURIComponent(click.linkId)}`}
                        className="font-mono text-xs font-semibold text-ink hover:underline underline-offset-4"
                      >
                        {formatShortUrl(click.alias)}
                      </Link>
                    </td>
                  )}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink">
                      <span aria-hidden="true">{click.flag}</span>
                      {click.country}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-ink">
                    {click.browser}
                  </td>
                  {!showLinkColumn && (
                    <td className="py-3 px-4 font-mono text-xs text-muted">
                      {click.referrer}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
