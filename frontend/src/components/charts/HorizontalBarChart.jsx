import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardHeader, Skeleton } from '../ui';

/**
 * Reusable bar chart panel for Operating Systems and Referrers breakdowns.
 */
export function HorizontalBarChart({ title, subtitle, data = [], loading = false }) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={86}
                tick={{ fontSize: 11, fill: 'var(--color-ink)', fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--color-surface-muted)' }}
                contentStyle={{
                  backgroundColor: 'var(--color-obsidian)',
                  border: '1px solid var(--color-ink)',
                  color: 'var(--color-canvas)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" fill="var(--color-obsidian)" radius={[0, 2, 2, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
