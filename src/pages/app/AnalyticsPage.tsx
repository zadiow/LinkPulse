import React, { useState } from 'react';
import { Activity, Link2, MousePointerClick, TrendingUp } from 'lucide-react';
import { useLinks } from '../../context/LinksContext';

const MOCK_TIME_SERIES = {
  '7D': [
    { label: 'Mon', clicks: 210 },
    { label: 'Tue', clicks: 340 },
    { label: 'Wed', clicks: 295 },
    { label: 'Thu', clicks: 480 },
    { label: 'Fri', clicks: 410 },
    { label: 'Sat', clicks: 520 },
    { label: 'Sun', clicks: 348 },
  ],
  '30D': [
    { label: 'W1', clicks: 680 },
    { label: 'W2', clicks: 890 },
    { label: 'W3', clicks: 740 },
    { label: 'W4', clicks: 1120 },
  ],
};

const MOCK_RECENT_ACTIVITY = [
  { id: 1, link: 'lnk.pls/launch26', location: 'New York, US', device: 'iOS Safari', time: '2m ago' },
  { id: 2, link: 'lnk.pls/edge-docs', location: 'Berlin, DE', device: 'Chrome Desktop', time: '9m ago' },
  { id: 3, link: 'lnk.pls/launch26', location: 'London, UK', device: 'Android Chrome', time: '14m ago' },
  { id: 4, link: 'lnk.pls/ber92k', location: 'Tokyo, JP', device: 'iOS Safari', time: '28m ago' },
];

export const AnalyticsPage: React.FC = () => {
  const { links, totalClicks } = useLinks();
  const [range, setRange] = useState<'7D' | '30D'>('7D');

  const series = MOCK_TIME_SERIES[range];
  const maxClicks = Math.max(...series.map((d) => d.clicks), 1);
  const topLinks = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const avgClicks = links.length > 0 ? Math.round(totalClicks / links.length) : 0;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#141513]/15 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#141513]/55 block mb-2">
            04 // LIVE TELEMETRY
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141513]">
            Analytics
          </h1>
          <p className="text-sm text-[#141513]/65 mt-1">
            Monitor click velocity, top-performing links, and recent activity.
          </p>
        </div>
        <span className="font-mono text-[11px] px-3 py-1 bg-[#0E0F0D] text-[#C8FF2E] tracking-[0.12em]">
          DEMO TELEMETRY + LIVE COUNTS
        </span>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0E0F0D] text-[#F5F6F0] border border-[#141513] p-5">
          <div className="flex items-center justify-between text-[#C8FF2E]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Total Clicks</span>
            <MousePointerClick className="w-4 h-4" />
          </div>
          <div className="font-display text-3xl font-bold mt-2">
            {totalClicks.toLocaleString()}
          </div>
        </div>

        <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-5">
          <div className="flex items-center justify-between text-[#141513]/55">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Active Links</span>
            <Link2 className="w-4 h-4" />
          </div>
          <div className="font-display text-3xl font-bold mt-2">{links.length}</div>
        </div>

        <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-5">
          <div className="flex items-center justify-between text-[#141513]/55">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Avg. Clicks / Link</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="font-display text-3xl font-bold mt-2">
            {avgClicks.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Click Activity Chart */}
      <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[#141513]">
              Click activity over time
            </h2>
            <p className="font-mono text-[11px] text-[#141513]/50 mt-0.5">
              Sample time-series distribution
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#F5F6F0] p-1 border border-[#141513]/20">
            {(['7D', '30D'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRange(tab)}
                className={`px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                  range === tab
                    ? 'bg-[#0E0F0D] text-[#C8FF2E] font-semibold'
                    : 'text-[#141513]/65 hover:text-[#141513]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="h-52 flex items-end gap-3 sm:gap-5 pt-4 border-b border-[#141513]/15 pb-2">
          {series.map((point) => {
            const heightPct = Math.round((point.clicks / maxClicks) * 100);
            return (
              <div key={point.label} className="flex-1 h-full flex flex-col justify-end items-center gap-2 group">
                <span className="font-mono text-[10px] text-[#141513]/70 opacity-0 group-hover:opacity-100 transition-opacity">
                  {point.clicks}
                </span>
                <div
                  style={{ height: `${heightPct}%` }}
                  className="w-full max-w-[48px] bg-[#141513] group-hover:bg-[#C8FF2E] transition-colors"
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between gap-3 sm:gap-5 pt-2">
          {series.map((point) => (
            <div key={point.label} className="flex-1 text-center font-mono text-xs text-[#141513]/55">
              {point.label}
            </div>
          ))}
        </div>
      </div>

      {/* Top Performing Links + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFFFF]/85 border border-[#141513]/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#141513]/15">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#141513]">
              Top-performing links
            </h2>
          </div>
          <div className="divide-y divide-[#141513]/15">
            {topLinks.map((link, idx) => (
              <div key={link.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#141513]/[0.025] transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-[#141513]/40 w-5">0{idx + 1}</span>
                  <div className="min-w-0">
                    <div className="font-mono text-sm font-semibold text-[#141513] truncate">
                      {link.shortUrl}
                    </div>
                    <div className="text-xs text-[#141513]/50 truncate max-w-xs">
                      {link.originalUrl}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#141513] shrink-0 tabular-nums">
                  {link.clicks.toLocaleString()} clicks
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#0E0F0D] text-[#F5F6F0] border border-[#141513] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F5F6F0]/12 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#F5F6F0]">
              Recent activity
            </h2>
            <Activity className="w-4 h-4 text-[#C8FF2E]" />
          </div>
          <div className="divide-y divide-[#F5F6F0]/10">
            {MOCK_RECENT_ACTIVITY.map((event) => (
              <div key={event.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-[#C8FF2E]">
                    {event.link}
                  </div>
                  <div className="text-xs text-[#F5F6F0]/55 mt-0.5">
                    {event.location} • {event.device}
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#F5F6F0]/45 shrink-0">
                  {event.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
