import { SHORT_DOMAIN } from './formatters';

const ALIAS_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,31}$/;
const SELF_HOSTS = new Set([SHORT_DOMAIN, `www.${SHORT_DOMAIN}`, 'linkpulse.dev', 'www.linkpulse.dev']);

/**
 * Validate a destination URL:
 * - Must be http:// or https://
 * - Must not point to LinkPulse itself (prevents redirect loops)
 */
export function validateDestinationUrl(raw) {
  const value = (raw ?? '').trim();
  if (!value) {
    return 'Destination URL is required.';
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return 'Enter a valid URL starting with http:// or https://.';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'Only http:// and https:// URLs are allowed.';
  }

  const host = parsed.hostname.toLowerCase();
  const currentHost = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  if (SELF_HOSTS.has(host) || (currentHost && host === currentHost && parsed.pathname.startsWith('/l/'))) {
    return 'Link cannot point to LinkPulse itself (redirect loop detected).';
  }

  return null;
}

/**
 * Validate an optional custom alias.
 */
export function validateAlias(raw) {
  const value = (raw ?? '').trim();
  if (!value) return null; // Optional
  if (!ALIAS_REGEX.test(value)) {
    return 'Alias must be 2–32 characters using letters, numbers, hyphens, or underscores.';
  }
  return null;
}

/**
 * Validate expiry date (YYYY-MM-DD or ISO) is strictly in the future.
 */
export function validateExpiryDate(raw, required = false) {
  const value = (raw ?? '').trim();
  if (!value) {
    return required ? 'Please choose an expiry date.' : null;
  }

  const date = new Date(`${value}T23:59:59`);
  if (Number.isNaN(date.getTime())) {
    return 'Enter a valid expiry date.';
  }

  if (date.getTime() <= Date.now()) {
    return 'Expiry date must be in the future.';
  }

  return null;
}

/**
 * Validate max clicks quota is an integer >= 1.
 */
export function validateMaxClicks(raw, required = false) {
  if (raw === '' || raw === null || raw === undefined) {
    return required ? 'Please enter a maximum click limit.' : null;
  }

  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1) {
    return 'Max clicks must be at least 1.';
  }

  return null;
}
