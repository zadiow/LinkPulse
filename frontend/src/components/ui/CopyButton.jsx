import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from './Button';

/**
 * Copy-to-clipboard button that animates to a checkmark on success.
 */
export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  size = 'sm',
  variant = 'secondary',
  iconOnly = false,
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older browsers or non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <Button
      type="button"
      size={iconOnly ? 'icon' : size}
      variant={copied ? 'pulse' : variant}
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : `Copy ${value}`}
      className={`transition-all ${className}`}
    >
      {copied ? (
        <Check className="w-4 h-4 shrink-0" />
      ) : (
        <Copy className="w-4 h-4 shrink-0" />
      )}
      {!iconOnly && <span>{copied ? copiedLabel : label}</span>}
    </Button>
  );
}
