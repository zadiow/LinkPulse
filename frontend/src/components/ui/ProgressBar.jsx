import React from 'react';

/**
 * Quota / click progress bar. Shifts color to warning near capacity and danger at 100%.
 */
export function ProgressBar({ value = 0, max = 100, label, showCounts = false, className = '' }) {
  const safeMax = max && max > 0 ? max : 0;
  const pct = safeMax > 0 ? Math.min(100, Math.round((value / safeMax) * 100)) : 0;

  let barTone = 'bg-pulse';
  if (pct >= 100) {
    barTone = 'bg-danger';
  } else if (pct >= 80) {
    barTone = 'bg-warning';
  }

  return (
    <div className={`w-full ${className}`}>
      {(label || showCounts) && (
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted mb-1">
          <span>{label}</span>
          {showCounts && safeMax > 0 && (
            <span className="tabular-nums text-ink font-medium">
              {value} / {safeMax}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={safeMax || 100}
        aria-label={label || 'Quota progress'}
        className="h-2 w-full bg-surface-muted overflow-hidden border border-border"
      >
        <div
          className={`h-full transition-all duration-300 ${barTone}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
