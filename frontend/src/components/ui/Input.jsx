import React from 'react';

/**
 * Form input primitive with visible label, optional prefix, helper text, and error state.
 */
export const Input = React.forwardRef(function Input(
  {
    id,
    label,
    prefix,
    hint,
    error,
    className = '',
    inputClassName = '',
    ...props
  },
  ref
) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1.5"
        >
          {label}
        </label>
      )}
      <div
        className={`flex items-stretch bg-surface border transition-colors focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-1 focus-within:ring-offset-canvas ${
          error ? 'border-danger' : 'border-border-strong'
        }`}
      >
        {prefix && (
          <span className="inline-flex items-center px-3 bg-surface-muted border-r border-border font-mono text-xs text-muted select-none shrink-0">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full min-h-[44px] px-3.5 py-2 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none ${inputClassName}`}
          {...props}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
});
