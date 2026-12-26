import React from 'react';
import { Card, CardHeader, SkeletonRows } from '../ui';
import { formatNumber } from '../../lib/formatters';

/**
 * Geographic breakdown list with country flags and mini progress bars.
 */
export function CountriesPanel({ data = [], loading = false }) {
  const maxVal = Math.max(1, ...data.map((c) => c.value || 0));

  return (
    <Card>
      <CardHeader title="Countries" subtitle="Top visitor locations" />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : data.length === 0 ? (
        <p className="text-sm text-muted py-4">No geographic data yet.</p>
      ) : (
        <ul className="space-y-3">
          {data.map((item) => {
            const pct = Math.round(((item.value || 0) / maxVal) * 100);
            return (
              <li key={item.name}>
                <div className="flex items-center justify-between gap-2 text-sm mb-1">
                  <span className="flex items-center gap-2 min-w-0">
                    <span aria-hidden="true" className="text-base leading-none">
                      {item.flag || '🌍'}
                    </span>
                    <span className="text-ink truncate">{item.name}</span>
                  </span>
                  <span className="font-mono text-xs text-muted tabular-nums shrink-0">
                    {formatNumber(item.value)}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full bg-obsidian transition-all duration-300"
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
