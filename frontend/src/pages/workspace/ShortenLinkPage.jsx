import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Link2,
  QrCode,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CopyButton,
  ErrorState,
  Input,
  ProgressBar,
  Skeleton,
} from '../../components/ui';
import { QrModal } from '../../components/links/QrModal';
import { checkAlias, createLink } from '../../api/links';
import {
  validateAlias,
  validateDestinationUrl,
  validateExpiryDate,
  validateMaxClicks,
} from '../../lib/linkValidation';
import { formatDate, formatFullShortUrl, formatShortUrl, SHORT_DOMAIN } from '../../lib/formatters';
import { downloadQrPng, generateQrPngDataUrl } from '../../lib/qr';

const EXPIRY_OPTIONS = [
  { id: 'never', label: 'Never' },
  { id: 'date', label: 'On date' },
  { id: 'clicks', label: 'After clicks' },
  { id: 'both', label: 'Both' },
];

/**
 * /links/new — Two-column shorten link form with live validation,
 * alias availability check, expiry pills, and instant result preview.
 */
export function ShortenLinkPage() {
  const [destinationUrl, setDestinationUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [expiryMode, setExpiryMode] = useState('never');
  const [expiresOn, setExpiresOn] = useState('');
  const [maxClicks, setMaxClicks] = useState('');

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [aliasStatus, setAliasStatus] = useState('idle'); // idle | checking | available | taken | invalid
  const [result, setResult] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const needsDate = expiryMode === 'date' || expiryMode === 'both';
  const needsClicks = expiryMode === 'clicks' || expiryMode === 'both';

  // Live alias format + availability check (debounced)
  useEffect(() => {
    const trimmed = alias.trim();
    if (!trimmed) {
      setAliasStatus('idle');
      return undefined;
    }

    const formatErr = validateAlias(trimmed);
    if (formatErr) {
      setAliasStatus('invalid');
      return undefined;
    }

    setAliasStatus('checking');
    const timer = window.setTimeout(async () => {
      try {
        const res = await checkAlias(trimmed);
        setAliasStatus(res.available ? 'available' : 'taken');
      } catch {
        setAliasStatus('idle');
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [alias]);

  // Generate QR preview whenever a short link is created
  useEffect(() => {
    if (!result) {
      setQrDataUrl('');
      return undefined;
    }
    let active = true;
    generateQrPngDataUrl(formatFullShortUrl(result.alias), { size: 220 }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [result]);

  const validateAll = () => {
    const next = {};
    const urlErr = validateDestinationUrl(destinationUrl);
    if (urlErr) next.destinationUrl = urlErr;

    const aliasErr = validateAlias(alias);
    if (aliasErr) {
      next.alias = aliasErr;
    } else if (alias.trim() && aliasStatus === 'taken') {
      next.alias = 'This custom alias is already taken.';
    }

    if (needsDate) {
      const dateErr = validateExpiryDate(expiresOn, true);
      if (dateErr) next.expiresOn = dateErr;
    }

    if (needsClicks) {
      const clicksErr = validateMaxClicks(maxClicks, true);
      if (clicksErr) next.maxClicks = clicksErr;
    }

    return next;
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateAll());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setTouched({
      destinationUrl: true,
      alias: true,
      expiresOn: true,
      maxClicks: true,
    });

    const validationErrors = validateAll();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        destinationUrl: destinationUrl.trim(),
        alias: alias.trim() || undefined,
        expiresAt: needsDate && expiresOn ? new Date(`${expiresOn}T23:59:59`).toISOString() : null,
        maxClicks: needsClicks && maxClicks ? Number(maxClicks) : null,
      };
      const created = await createLink(payload);
      setResult(created);
      setAlias('');
      setAliasStatus('idle');
    } catch (err) {
      const field = err?.response?.data?.field;
      const message = err?.response?.data?.detail || err?.message || 'Unable to shorten link.';
      if (field) {
        setErrors((prev) => ({ ...prev, [field]: message }));
      } else {
        setSubmitError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const liveUrlError = touched.destinationUrl ? validateDestinationUrl(destinationUrl) : errors.destinationUrl;
  const displayedAliasError =
    errors.alias ||
    (aliasStatus === 'invalid' ? validateAlias(alias) : null) ||
    (aliasStatus === 'taken' ? 'This custom alias is already taken.' : null);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          Workspace // Create
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
          Shorten link
        </h1>
      </div>

      {submitError && (
        <ErrorState
          title="Could not create link"
          message={submitError}
          onRetry={() => setSubmitError(null)}
        />
      )}

      {/* Two-Column White Card */}
      <Card padded={false} className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 p-5 sm:p-6 md:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-border"
          >
            <Input
              id="destination-url"
              label="Destination URL"
              type="url"
              placeholder="https://example.com/your-long-campaign-url"
              value={destinationUrl}
              onChange={(e) => {
                setDestinationUrl(e.target.value);
                if (touched.destinationUrl) {
                  setErrors((prev) => ({ ...prev, destinationUrl: validateDestinationUrl(e.target.value) }));
                }
              }}
              onBlur={() => handleFieldBlur('destinationUrl')}
              error={liveUrlError}
              hint="Supports http:// and https:// URLs only."
              autoComplete="url"
            />

            <div>
              <Input
                id="custom-alias"
                label="Custom alias (optional)"
                prefix={`${SHORT_DOMAIN}/`}
                placeholder="launch26"
                value={alias}
                onChange={(e) => {
                  setAlias(e.target.value);
                  setErrors((prev) => ({ ...prev, alias: null }));
                }}
                onBlur={() => handleFieldBlur('alias')}
                error={displayedAliasError}
              />
              {alias.trim() && aliasStatus !== 'idle' && aliasStatus !== 'invalid' && (
                <div className="mt-2 flex items-center gap-1.5" aria-live="polite">
                  {aliasStatus === 'checking' && (
                    <Badge tone="neutral">Checking availability…</Badge>
                  )}
                  {aliasStatus === 'available' && (
                    <Badge tone="success">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Available
                    </Badge>
                  )}
                  {aliasStatus === 'taken' && (
                    <Badge tone="danger">
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Already taken
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Expiry Selector Pills */}
            <fieldset>
              <legend className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
                Expiry rule
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EXPIRY_OPTIONS.map((option) => {
                  const active = expiryMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setExpiryMode(option.id);
                        setErrors((prev) => ({ ...prev, expiresOn: null, maxClicks: null }));
                      }}
                      aria-pressed={active}
                      className={`min-h-[44px] px-3 text-xs font-mono uppercase tracking-[0.06em] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        active
                          ? 'bg-obsidian text-pulse border-ink font-semibold'
                          : 'bg-surface text-ink border-border-strong hover:bg-surface-muted'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {(needsDate || needsClicks) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {needsDate && (
                  <Input
                    id="expires-on"
                    label="Expires on"
                    type="date"
                    value={expiresOn}
                    onChange={(e) => {
                      setExpiresOn(e.target.value);
                      if (touched.expiresOn) {
                        setErrors((prev) => ({ ...prev, expiresOn: validateExpiryDate(e.target.value, true) }));
                      }
                    }}
                    onBlur={() => handleFieldBlur('expiresOn')}
                    error={errors.expiresOn}
                  />
                )}
                {needsClicks && (
                  <Input
                    id="max-clicks"
                    label="Max clicks"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="100"
                    value={maxClicks}
                    onChange={(e) => {
                      setMaxClicks(e.target.value);
                      if (touched.maxClicks) {
                        setErrors((prev) => ({ ...prev, maxClicks: validateMaxClicks(e.target.value, true) }));
                      }
                    }}
                    onBlur={() => handleFieldBlur('maxClicks')}
                    error={errors.maxClicks}
                  />
                )}
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                variant="pulse"
                size="lg"
                loading={submitting}
                disabled={aliasStatus === 'checking'}
                className="w-full sm:w-auto"
              >
                <Sparkles className="w-4 h-4" />
                Shorten link
              </Button>
            </div>
          </form>

          {/* Right Column: Result Preview */}
          <div className="lg:col-span-5 p-5 sm:p-6 md:p-8 bg-canvas/60 flex flex-col justify-center">
            {!result ? (
              <div className="flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-border-strong bg-surface/60">
                <div className="w-12 h-12 bg-surface-muted border border-border flex items-center justify-center mb-4">
                  <Link2 className="w-5 h-5 text-muted" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-bold text-ink">Ready to shorten</h2>
                <p className="text-sm text-muted mt-1.5 max-w-xs">
                  Paste a destination URL and press <span className="text-ink font-medium">Shorten link</span> to preview your short URL and QR code.
                </p>
              </div>
            ) : (
              <div className="space-y-5" aria-live="polite">
                <div className="flex items-center justify-between gap-2">
                  <Badge status={result.status} />
                  {result.expiresAt && (
                    <span className="font-mono text-[11px] text-muted">
                      Expires {formatDate(result.expiresAt)}
                    </span>
                  )}
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Short link
                  </p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-ink break-all">
                    {formatShortUrl(result.alias)}
                  </p>
                  <p className="mt-1 text-xs text-muted truncate" title={result.destinationUrl}>
                    {result.destinationUrl}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <CopyButton
                    value={formatFullShortUrl(result.alias)}
                    label="Copy"
                    size="md"
                    variant="pulse"
                  />
                  <a
                    href={result.destinationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="secondary" size="md">
                      <ExternalLink className="w-4 h-4" />
                      Open
                    </Button>
                  </a>
                </div>

                {/* QR Preview */}
                <div className="p-4 bg-surface border border-border flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setQrModalOpen(true)}
                    aria-label="Open larger QR code preview"
                    className="w-24 h-24 shrink-0 border border-border p-1.5 bg-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR code for ${formatShortUrl(result.alias)}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Skeleton className="w-full h-full" />
                    )}
                  </button>
                  <div className="min-w-0 space-y-2">
                    <div className="text-sm font-medium text-ink">QR code ready</div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          downloadQrPng(formatFullShortUrl(result.alias), `${result.alias}-qr.png`)
                        }
                      >
                        <Download className="w-4 h-4" />
                        Download QR
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setQrModalOpen(true)}
                        aria-label="Expand QR code"
                      >
                        <QrCode className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Quota Bar */}
                {result.maxClicks ? (
                  <ProgressBar
                    value={result.clicks}
                    max={result.maxClicks}
                    label="Click quota"
                    showCounts
                  />
                ) : (
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
                    Unlimited clicks
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      <QrModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        link={result}
      />
    </div>
  );
}
