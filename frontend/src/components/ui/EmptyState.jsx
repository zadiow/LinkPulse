import React from 'react';
import { Link2 } from 'lucide-react';

/**
 * Friendly empty state card with optional icon and call-to-action.
 */
export function EmptyState({
  icon: Icon = Link2,
  title = 'Nothing here yet.',
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 bg-surface border border-border border-dashed ${className}`}
    >
      <div className="w-12 h-12 bg-surface-muted border border-border flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-ink" aria-hidden="true" />
      </div>
      <h3 className="font-display text-lg font-bold tracking-tight text-ink">{title}</h3>
      {description && (
        <p className="text-sm text-muted mt-1.5 max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
