import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardHeader, Skeleton } from '../ui';
import { formatNumber } from '../../lib/formatters';

const SLICE_COLORS = [
  'var(--color-pulse)',
  'var(--color-obsidian)',
  'var(--color-muted)',
  'var(--color-success)',
  'var(--color-warning)',
];

/**
 * Reusable donut chart panel for Browsers and Devices breakdowns.
 */
export function DonutChart({ title, subtitle, data = [], loading = false }) {
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="w-44 h-44 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-obsidian)',
                    border: '1px solid var(--color-ink)',
                    color: 'var(--color-canvas)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="w-full space-y-2.5 text-sm">
            {data.map((entry, idx) => {
              const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0;
              return (
                <li key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 shrink-0 border border-ink/20"
                      style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }}
                    />
                    <span className="text-ink truncate">{entry.name}</span>
                  </span>
                  <span className="font-mono text-xs text-muted tabular-nums whitespace-nowrap">
                    {formatNumber(entry.value)} ({pct}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
