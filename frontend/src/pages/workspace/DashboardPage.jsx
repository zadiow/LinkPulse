import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Clock,
  Link2,
  MousePointerClick,
  Plus,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../components/ui';
import {
  ClicksAreaChart,
  CountriesPanel,
  DonutChart,
  HorizontalBarChart,
  RecentActivityTable,
  TopLinksPanel,
} from '../../components/charts';
import { useAnalytics } from '../../hooks/useAnalytics';
import { formatNumber } from '../../lib/formatters';

const RANGES = [
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

function SummaryCard({ label, value, icon: Icon, badge, loading }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          {label}
        </span>
        <div className="w-8 h-8 bg-surface-muted border border-border flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-ink" aria-hidden="true" />
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-9 w-24 mt-3" />
      ) : (
        <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
          <span className="font-display text-3xl font-bold tracking-tight text-ink tabular-nums">
            {value}
          </span>
          {badge}
        </div>
      )}
    </Card>
  );
}

/**
 * /dashboard — Overall workspace performance, KPI cards, wide area chart,
 * breakdown panels, top links, and recent click activity.
 */
export function DashboardPage() {
  const [range, setRange] = useState('7d');
  const [groupBy, setGroupBy] = useState('day');

  const {
    summary,
    timeseries,
    browsers,
    os,
    devices,
    countries,
    topLinks,
    recentClicks,
    loading,
    error,
    refetch,
  } = useAnalytics({ range, groupBy });

  const isEmpty = !loading && !error && summary && !summary.hasAnyClicks;

  return (
    <div className="space-y-6">
      {/* Header + Range Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            Workspace // Overview
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
            Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex border border-border-strong bg-surface"
            role="group"
            aria-label="Select date range"
          >
            {RANGES.map((opt) => {
              const active = range === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRange(opt.id);
                    if (opt.id === '24h') setGroupBy('hour');
                    if (opt.id === '30d') setGroupBy('day');
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] px-4 font-mono text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    active ? 'bg-obsidian text-pulse font-semibold' : 'text-ink hover:bg-surface-muted'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Link to="/links/new">
            <Button variant="pulse">
              <Plus className="w-4 h-4" />
              Shorten link
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <ErrorState
          title="Unable to load analytics"
          message={error}
          onRetry={refetch}
        />
      )}

      {isEmpty && (
        <EmptyState
          icon={MousePointerClick}
          title="No clicks yet."
          description="Share a short link to start seeing real-time click velocity, devices, and geographic activity."
          action={
            <Link to="/links/new">
              <Button variant="pulse">Create your first link</Button>
            </Link>
          }
        />
      )}

      {!error && !isEmpty && (
        <>
          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SummaryCard
              label="Total clicks"
              value={formatNumber(summary?.totalClicks ?? 0)}
              icon={MousePointerClick}
              loading={loading}
              badge={
                summary ? (
                  <Badge tone="success">
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    +{summary.changePct}%
                  </Badge>
                ) : null
              }
            />
            <SummaryCard
              label="Active links"
              value={formatNumber(summary?.activeLinks ?? 0)}
              icon={Link2}
              loading={loading}
            />
            <SummaryCard
              label="Clicks today"
              value={formatNumber(summary?.clicksToday ?? 0)}
              icon={Activity}
              loading={loading}
            />
            <SummaryCard
              label="Expiring soon"
              value={formatNumber(summary?.expiringSoon ?? 0)}
              icon={Clock}
              loading={loading}
              badge={
                summary && summary.expiringSoon > 0 ? (
                  <Badge tone="warning">7 days</Badge>
                ) : null
              }
            />
          </div>

          {/* Wide Area Chart */}
          <ClicksAreaChart
            data={timeseries}
            groupBy={groupBy}
            onGroupByChange={setGroupBy}
            loading={loading}
          />

          {/* Middle Breakdown Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TopLinksPanel links={topLinks} loading={loading} />
            <CountriesPanel data={countries} loading={loading} />
            <DonutChart
              title="Browsers"
              subtitle="Click share by browser"
              data={browsers}
              loading={loading}
            />
            <DonutChart
              title="Devices"
              subtitle="Click share by device type"
              data={devices}
              loading={loading}
            />
          </div>

          {/* Operating Systems Bar Chart */}
          <HorizontalBarChart
            title="Operating systems"
            subtitle="Visitor OS distribution"
            data={os}
            loading={loading}
          />

          {/* Recent Activity */}
          <RecentActivityTable clicks={recentClicks} loading={loading} showLinkColumn />
        </>
      )}
    </div>
  );
}
