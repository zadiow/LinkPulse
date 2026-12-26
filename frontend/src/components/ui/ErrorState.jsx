import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

/**
 * Consistent error banner/card with optional retry action.
 */
export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this data. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center text-center py-10 px-6 bg-danger-bg/40 border border-danger/25 ${className}`}
    >
      <div className="w-11 h-11 bg-danger-bg border border-danger/25 flex items-center justify-center mb-3">
        <AlertTriangle className="w-5 h-5 text-danger" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-bold text-ink">{title}</h3>
      <p className="text-sm text-muted mt-1 max-w-md">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          <RotateCcw className="w-4 h-4" />
          Retry
        </Button>
      )}
    </div>
  );
}
