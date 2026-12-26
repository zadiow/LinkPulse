import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-surface-muted text-ink border-border',
  pulse: 'bg-pulse text-ink border-ink/30',
  success: 'bg-success-bg text-success border-success/25',
  warning: 'bg-warning-bg text-warning border-warning/25',
  danger: 'bg-danger-bg text-danger border-danger/25',
  info: 'bg-info-bg text-info border-info/25',
};

const STATUS_MAP = {
  ACTIVE: { label: 'Active', tone: 'success' },
  EXPIRED_BY_DATE: { label: 'Expired', tone: 'danger' },
  QUOTA_REACHED: { label: 'Quota reached', tone: 'warning' },
  DISABLED: { label: 'Disabled', tone: 'neutral' },
};

/**
 * Status / semantic badge. Pass `status` for link statuses or `tone` for custom labels.
 */
export function Badge({ status, tone = 'neutral', className = '', children }) {
  const mapped = status ? STATUS_MAP[status] : null;
  const resolvedTone = mapped?.tone ?? tone;
  const content = children ?? mapped?.label ?? status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[11px] font-medium uppercase tracking-[0.06em] whitespace-nowrap ${
        TONE_CLASSES[resolvedTone] ?? TONE_CLASSES.neutral
      } ${className}`}
    >
      {status === 'ACTIVE' && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
      )}
      {content}
    </span>
  );
}
