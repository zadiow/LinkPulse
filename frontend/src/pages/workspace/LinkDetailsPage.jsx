import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  QrCode,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  CopyButton,
  ErrorState,
  ProgressBar,
  Skeleton,
} from '../../components/ui';
import {
  ClicksAreaChart,
  CountriesPanel,
  DonutChart,
  HorizontalBarChart,
  RecentActivityTable,
} from '../../components/charts';
import { QrModal } from '../../components/links/QrModal';
import { deleteLink, getLinkById, updateLink } from '../../api/links';
import { useAnalytics } from '../../hooks/useAnalytics';
import { formatDate, formatFullShortUrl, formatNumber, formatShortUrl } from '../../lib/formatters';
import { downloadQrPng, generateQrPngDataUrl } from '../../lib/qr';

const RANGES = [
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

/**
 * /links/:id — Detailed analytics and management actions for a single link.
 */
export function LinkDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [link, setLink] = useState(null);
  const [linkLoading, setLinkLoading] = useState(true);
  const [linkError, setLinkError] = useState(null);

  const [range, setRange] = useState('7d');
  const [groupBy, setGroupBy] = useState('day');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const analytics = useAnalytics({ range, groupBy, linkId: id });

  useEffect(() => {
    let active = true;
    setLinkLoading(true);
    setLinkError(null);
    getLinkById(id)
      .then((data) => {
        if (active) setLink(data);
      })
      .catch((err) => {
        if (active) {
          setLinkError(err?.response?.data?.detail || err?.message || 'Link not found.');
        }
      })
      .finally(() => {
        if (active) setLinkLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!link) return undefined;
    let active = true;
    generateQrPngDataUrl(formatFullShortUrl(link.alias), { size: 240 }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [link]);

  const handleToggleStatus = async () => {
    if (!link) return;
    const nextStatus = link.status === 'DISABLED' ? 'ACTIVE' : 'DISABLED';
    const updated = await updateLink(link.id, { status: nextStatus });
    setLink(updated);
  };

  const handleDelete = async () => {
    if (!link) return;
    setDeleting(true);
    try {
      await deleteLink(link.id);
      navigate('/links', { replace: true });
    } finally {
      setDeleting(false);
    }
  };

  if (linkLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (linkError || !link) {
    return (
      <div className="space-y-4">
        <Link to="/links" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-muted hover:text-ink">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to My links
        </Link>
        <ErrorState
          title="Link not found"
          message={linkError || 'This link does not exist or may have been deleted.'}
          onRetry={() => navigate('/links')}
        />
      </div>
    );
  }

  const shortDisplay = formatShortUrl(link.alias);
  const fullShort = formatFullShortUrl(link.alias);
  const isDisabled = link.status === 'DISABLED';

  return (
    <div className="space-y-6">
      <Link
        to="/links"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-muted hover:text-ink"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to My links
      </Link>

      {/* Header Card */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-2xl sm:text-3xl font-bold text-ink break-all">
                {shortDisplay}
              </h1>
              <Badge status={link.status} />
            </div>
            <p className="font-mono text-xs text-muted truncate max-w-2xl" title={link.destinationUrl}>
              {link.destinationUrl}
            </p>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-muted pt-1">
              <span>Created {formatDate(link.createdAt)}</span>
              <span>Total clicks: <strong className="text-ink">{formatNumber(link.clicks)}</strong></span>
              {link.expiresAt && <span>Expires {formatDate(link.expiresAt)}</span>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={fullShort} label="Copy" variant="pulse" />
            <a href={link.destinationUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" size="sm">
                <ExternalLink className="w-4 h-4" />
                Open
              </Button>
            </a>
            <Button variant="secondary" size="sm" onClick={() => setQrModalOpen(true)}>
              <QrCode className="w-4 h-4" />
              QR
            </Button>
            <Button variant="secondary" size="sm" onClick={handleToggleStatus}>
              {isDisabled ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
              {isDisabled ? 'Enable' : 'Disable'}
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>

        {link.maxClicks && (
          <div className="mt-5 max-w-md">
            <ProgressBar value={link.clicks} max={link.maxClicks} label="Click quota" showCounts />
          </div>
        )}
      </Card>

      {/* Range Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-tight text-ink">Link performance</h2>
        <div className="inline-flex border border-border-strong bg-surface" role="group" aria-label="Select date range">
          {RANGES.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id);
                  if (opt.id === '24h') setGroupBy('hour');
                  if (opt.id === '30d') setGroupBy('day');
                }}
                aria-pressed={active}
                className={`min-h-[44px] px-4 font-mono text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                  active ? 'bg-obsidian text-pulse font-semibold' : 'text-ink hover:bg-surface-muted'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {analytics.error && (
        <ErrorState
          title="Unable to load link analytics"
          message={analytics.error}
          onRetry={analytics.refetch}
        />
      )}

      {!analytics.error && (
        <>
          <ClicksAreaChart
            data={analytics.timeseries}
            groupBy={groupBy}
            onGroupByChange={setGroupBy}
            loading={analytics.loading}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <DonutChart
              title="Browsers"
              subtitle="Click share by browser"
              data={analytics.browsers}
              loading={analytics.loading}
            />
            <DonutChart
              title="Devices"
              subtitle="Click share by device type"
              data={analytics.devices}
              loading={analytics.loading}
            />
            <HorizontalBarChart
              title="Operating systems"
              subtitle="Visitor OS distribution"
              data={analytics.os}
              loading={analytics.loading}
            />
            <HorizontalBarChart
              title="Referrers"
              subtitle="Where clicks originated"
              data={analytics.referrers}
              loading={analytics.loading}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <CountriesPanel data={analytics.countries} loading={analytics.loading} />
            </div>

            <Card>
              <CardHeader title="QR code" subtitle="Ready to share offline" />
              <div className="flex flex-col items-center text-center">
                <div className="w-40 h-40 border border-border p-2 bg-surface">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${shortDisplay}`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Skeleton className="w-full h-full" />
                  )}
                </div>
                <div className="mt-4 w-full flex flex-col gap-2">
                  <Button
                    variant="pulse"
                    size="sm"
                    onClick={() => downloadQrPng(fullShort, `${link.alias}-qr.png`)}
                  >
                    <Download className="w-4 h-4" />
                    Download PNG
                  </Button>
                  <Link to={`/qr?link=${encodeURIComponent(link.id)}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      Customize in QR Studio
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          <RecentActivityTable
            clicks={analytics.recentClicks}
            loading={analytics.loading}
            showLinkColumn={false}
          />
        </>
      )}

      <QrModal open={qrModalOpen} onClose={() => setQrModalOpen(false)} link={link} />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete link?"
        description={`Permanently delete ${shortDisplay}? This action cannot be undone.`}
        confirmLabel="Delete link"
      />
    </div>
  );
}
