import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, QrCode } from 'lucide-react';
import { Button, CopyButton, Modal, Skeleton } from '../ui';
import { formatFullShortUrl, formatShortUrl } from '../../lib/formatters';
import { downloadQrPng, downloadQrSvg, generateQrPngDataUrl } from '../../lib/qr';

/**
 * Reusable QR Code preview modal opened from the My links table and Shorten result.
 */
export function QrModal({ open, onClose, link }) {
  const [dataUrl, setDataUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const shortDisplay = link ? formatShortUrl(link.alias) : '';
  const fullUrl = link ? formatFullShortUrl(link.alias) : '';

  useEffect(() => {
    if (!open || !link) return;
    let active = true;
    setLoading(true);
    generateQrPngDataUrl(fullUrl, { size: 320 })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, link, fullUrl]);

  if (!link) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="QR Code"
      subtitle={shortDisplay}
      maxWidth="max-w-sm"
    >
      <div className="flex flex-col items-center text-center">
        <div className="w-56 h-56 bg-surface border border-border p-3 flex items-center justify-center">
          {loading || !dataUrl ? (
            <Skeleton className="w-full h-full" />
          ) : (
            <img
              src={dataUrl}
              alt={`QR code for ${shortDisplay}`}
              className="w-full h-full object-contain"
            />
          )}
        </div>

        <p className="mt-4 font-mono text-sm font-semibold text-ink">{shortDisplay}</p>
        <p className="mt-1 text-xs text-muted truncate max-w-full" title={link.destinationUrl}>
          {link.destinationUrl}
        </p>

        <div className="mt-5 w-full grid grid-cols-2 gap-2.5">
          <Button
            variant="pulse"
            onClick={() => downloadQrPng(fullUrl, `${link.alias}-qr.png`)}
          >
            <Download className="w-4 h-4" />
            PNG
          </Button>
          <Button
            variant="secondary"
            onClick={() => downloadQrSvg(fullUrl, `${link.alias}-qr.svg`)}
          >
            <Download className="w-4 h-4" />
            SVG
          </Button>
        </div>

        <div className="mt-2.5 w-full flex items-center gap-2.5">
          <CopyButton value={fullUrl} label="Copy link" className="flex-1" />
          <Link to={`/qr?link=${encodeURIComponent(link.id)}`} onClick={onClose} className="flex-1">
            <Button variant="ghost" className="w-full border-border">
              <QrCode className="w-4 h-4" />
              Customize
            </Button>
          </Link>
        </div>

        <a
          href={link.destinationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          Open destination
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Modal>
  );
}
