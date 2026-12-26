import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-ink text-canvas hover:bg-obsidian border border-ink',
  pulse: 'bg-pulse text-ink hover:bg-pulse-hover border border-ink font-semibold',
  secondary: 'bg-surface text-ink hover:bg-surface-muted border border-border-strong',
  ghost: 'bg-transparent text-ink hover:bg-surface-muted border border-transparent',
  danger: 'bg-danger text-surface hover:opacity-90 border border-danger',
};

const SIZE_CLASSES = {
  sm: 'min-h-[44px] px-3.5 text-xs',
  md: 'min-h-[44px] px-5 text-sm',
  lg: 'min-h-[48px] px-6 text-base',
  icon: 'min-h-[44px] min-w-[44px] p-2.5',
};

/**
 * Accessible, token-styled button primitive with >= 44px touch targets.
 */
export const Button = React.forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    loading = false,
    disabled = false,
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  );
});
