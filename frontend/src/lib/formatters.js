export const SHORT_DOMAIN = 'lpul.se';

/**
 * Format a short alias into the display short URL (e.g. lpul.se/launch26).
 */
export function formatShortUrl(alias) {
  return `${SHORT_DOMAIN}/${alias}`;
}

/**
 * Format a full clickable URL for previews and QR codes.
 */
export function formatFullShortUrl(alias) {
  return `https://${SHORT_DOMAIN}/${alias}`;
}

/**
 * Format ISO date string into a concise readable date (e.g. Dec 26, 2026).
 */
export function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format ISO timestamp into a compact relative time label (e.g. 4m ago).
 */
export function formatRelativeTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDate(iso);
}

/**
 * Truncate long destination URLs cleanly for tables.
 */
export function truncateText(str, maxLength = 42) {
  if (!str) return '';
  return str.length > maxLength ? `${str.slice(0, maxLength)}…` : str;
}

/**
 * Format numbers with locale separators (e.g. 12,480).
 */
export function formatNumber(num) {
  return new Intl.NumberFormat('en-US').format(Number(num) || 0);
}
