import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardHeader, Skeleton } from '../ui';

/**
 * Wide clicks-over-time area chart with hour/day group-by toggle.
 */
export function ClicksAreaChart({ data = [], groupBy, onGroupByChange, loading = false }) {
  return (
    <Card>
      <CardHeader
        title="Clicks over time"
        subtitle="Total tracked click volume for the selected period"
        action={
          <div className="inline-flex border border-border-strong bg-surface" role="group" aria-label="Group clicks by">
            {['hour', 'day'].map((mode) => {
              const active = groupBy === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onGroupByChange?.(mode)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-4 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    active ? 'bg-obsidian text-pulse font-semibold' : 'text-ink hover:bg-surface-muted'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        }
      />

      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="clicksAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-pulse)" stopOpacity={0.75} />
                  <stop offset="95%" stopColor="var(--color-pulse)" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-obsidian)',
                  border: '1px solid var(--color-ink)',
                  color: 'var(--color-canvas)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                }}
                labelStyle={{ color: 'var(--color-pulse)', marginBottom: 4 }}
              />
              <Area
                type="monotone"
                dataKey="clicks"
                stroke="var(--color-ink)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#clicksAreaFill)"
                activeDot={{ r: 5, fill: 'var(--color-pulse)', stroke: 'var(--color-ink)', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
