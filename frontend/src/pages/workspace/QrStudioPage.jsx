import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Link2, Search } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CopyButton,
  EmptyState,
  ErrorState,
  Skeleton,
  SkeletonRows,
} from '../../components/ui';
import { useLinks } from '../../hooks/useLinks';
import { formatFullShortUrl, formatShortUrl, truncateText } from '../../lib/formatters';
import { downloadQrPng, downloadQrSvg, generateQrPngDataUrl } from '../../lib/qr';

const SIZE_MIN = 160;
const SIZE_MAX = 640;

/**
 * /qr — QR Studio with searchable link selector on the left and live QR preview
 * with foreground color, background color, size controls, and PNG/SVG downloads.
 * Supports /qr?link=ID to preselect a specific link.
 */
export function QrStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('link');

  const { links, loading, error, refetch } = useLinks();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(requestedId || null);

  const [fgColor, setFgColor] = useState('#141513');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState(320);

  const [previewUrl, setPreviewUrl] = useState('');
  const [generating, setGenerating] = useState(false);

  // Sync URL query param selection once links load
  useEffect(() => {
    if (loading || links.length === 0) return;
    if (requestedId && links.some((l) => l.id === requestedId)) {
      setSelectedId(requestedId);
    } else if (!selectedId || !links.some((l) => l.id === selectedId)) {
      setSelectedId(links[0].id);
    }
  }, [links, loading, requestedId, selectedId]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (l) =>
        l.alias.toLowerCase().includes(q) ||
        l.destinationUrl.toLowerCase().includes(q)
    );
  }, [links, search]);

  const selectedLink = useMemo(
    () => links.find((l) => l.id === selectedId) ?? null,
    [links, selectedId]
  );

  const fullUrl = selectedLink ? formatFullShortUrl(selectedLink.alias) : '';
  const shortDisplay = selectedLink ? formatShortUrl(selectedLink.alias) : '';

  useEffect(() => {
    if (!selectedLink) {
      setPreviewUrl('');
      return undefined;
    }
    let active = true;
    setGenerating(true);
    generateQrPngDataUrl(fullUrl, {
      size,
      darkColor: fgColor,
      lightColor: bgColor,
    })
      .then((url) => {
        if (active) setPreviewUrl(url);
      })
      .finally(() => {
        if (active) setGenerating(false);
      });
    return () => {
      active = false;
    };
  }, [selectedLink, fullUrl, size, fgColor, bgColor]);

  const handleSelectLink = (link) => {
    setSelectedId(link.id);
    setSearchParams({ link: link.id }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          Workspace // Studio
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink mt-1">
          QR codes
        </h1>
      </div>

      {error && (
        <ErrorState
          title="Unable to load links"
          message={error}
          onRetry={refetch}
        />
      )}

      {!error && !loading && links.length === 0 && (
        <EmptyState
          icon={Link2}
          title="No links yet."
          description="Create a short link first so you can customize and download its QR code."
          action={
            <Link to="/links/new">
              <Button variant="pulse">Create your first link</Button>
            </Link>
          }
        />
      )}

      {!error && (loading || links.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Searchable Link List */}
          <Card padded={false} className="lg:col-span-5 overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search links..."
                  aria-label="Search links for QR studio"
                  className="w-full min-h-[44px] pl-10 pr-3.5 bg-surface border border-border-strong text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-ink"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-4">
                <SkeletonRows rows={5} />
              </div>
            ) : filteredLinks.length === 0 ? (
              <p className="p-6 text-sm text-muted text-center">No matching links found.</p>
            ) : (
              <ul className="divide-y divide-border max-h-[520px] overflow-y-auto" role="listbox" aria-label="Select a link">
                {filteredLinks.map((link) => {
                  const isSelected = link.id === selectedId;
                  return (
                    <li key={link.id} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onClick={() => handleSelectLink(link)}
                        className={`w-full min-h-[56px] px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink ${
                          isSelected
                            ? 'bg-obsidian text-canvas'
                            : 'bg-surface hover:bg-surface-muted/60 text-ink'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className={`font-mono text-sm font-semibold truncate ${isSelected ? 'text-pulse' : 'text-ink'}`}>
                            {formatShortUrl(link.alias)}
                          </div>
                          <div className={`font-mono text-[11px] truncate ${isSelected ? 'text-canvas/65' : 'text-muted'}`}>
                            {truncateText(link.destinationUrl, 34)}
                          </div>
                        </div>
                        <Badge status={link.status} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Right: Live QR Preview + Controls */}
          <Card className="lg:col-span-7 space-y-6">
            {loading || !selectedLink ? (
              <div className="flex flex-col items-center gap-4 py-8">
                <Skeleton className="w-64 h-64" />
                <Skeleton className="h-5 w-48" />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      Live preview
                    </p>
                    <h2 className="font-mono text-xl font-bold text-ink truncate">
                      {shortDisplay}
                    </h2>
                  </div>
                  <CopyButton value={fullUrl} label="Copy link" />
                </div>

                {/* Preview Box */}
                <div className="flex items-center justify-center py-6 px-4 bg-canvas border border-border">
                  <div
                    className="p-4 border border-border-strong transition-all"
                    style={{ backgroundColor: bgColor }}
                  >
                    {generating || !previewUrl ? (
                      <Skeleton className="w-56 h-56" />
                    ) : (
                      <img
                        src={previewUrl}
                        alt={`QR code preview for ${shortDisplay}`}
                        className="block max-w-full h-auto"
                        style={{ width: Math.min(size, 320), height: Math.min(size, 320) }}
                      />
                    )}
                  </div>
                </div>

                {/* Customization Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="qr-fg-color"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1.5"
                    >
                      Foreground color
                    </label>
                    <div className="flex items-center gap-3 min-h-[44px] px-3 bg-surface border border-border-strong">
                      <input
                        id="qr-fg-color"
                        type="color"
                        value={fgColor}
                        onChange={(e) => setFgColor(e.target.value)}
                        className="w-8 h-8 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-xs text-ink uppercase">{fgColor}</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="qr-bg-color"
                      className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1.5"
                    >
                      Background color
                    </label>
                    <div className="flex items-center gap-3 min-h-[44px] px-3 bg-surface border border-border-strong">
                      <input
                        id="qr-bg-color"
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-8 h-8 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-xs text-ink uppercase">{bgColor}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="qr-size"
                      className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                    >
                      Export size
                    </label>
                    <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                      {size} × {size} px
                    </span>
                  </div>
                  <input
                    id="qr-size"
                    type="range"
                    min={SIZE_MIN}
                    max={SIZE_MAX}
                    step={32}
                    value={size}
                    onChange={(e) => setSize(Number(e.target.value))}
                    className="w-full accent-ink cursor-pointer min-h-[44px]"
                  />
                </div>

                {/* Download Actions */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    variant="pulse"
                    size="lg"
                    className="flex-1 min-w-[160px]"
                    onClick={() =>
                      downloadQrPng(fullUrl, `${selectedLink.alias}-qr.png`, {
                        size,
                        darkColor: fgColor,
                        lightColor: bgColor,
                      })
                    }
                  >
                    <Download className="w-4 h-4" />
                    Download PNG
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="flex-1 min-w-[160px]"
                    onClick={() =>
                      downloadQrSvg(fullUrl, `${selectedLink.alias}-qr.svg`, {
                        size,
                        darkColor: fgColor,
                        lightColor: bgColor,
                      })
                    }
                  >
                    <Download className="w-4 h-4" />
                    Download SVG
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
