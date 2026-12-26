import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { useLinks } from '../../context/LinksContext';
import { MagneticButton } from '../../components/MagneticButton';

export const QrCodesPage: React.FC = () => {
  const { links } = useLinks();

  const [urlInput, setUrlInput] = useState('https://lnk.pls/launch26');
  const [activeUrl, setActiveUrl] = useState('https://lnk.pls/launch26');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const compileQr = async (target: string) => {
    try {
      const pngUrl = await QRCode.toDataURL(target, {
        width: 512,
        margin: 2,
        color: { dark: '#141513', light: '#FFFFFF' },
      });
      const svgString = await QRCode.toString(target, {
        type: 'svg',
        margin: 2,
        color: { dark: '#141513', light: '#FFFFFF' },
      });
      setQrDataUrl(pngUrl);
      setQrSvg(svgString);
    } catch {
      setError('Unable to generate QR code for this URL.');
    }
  };

  useEffect(() => {
    compileQr(activeUrl);
  }, [activeUrl]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Enter a URL to generate a QR code.');
      return;
    }
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      new URL(normalized);
    } catch {
      setError('Please enter a valid URL.');
      return;
    }
    setActiveUrl(normalized);
  };

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = 'linkpulse-qr.png';
    a.click();
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'linkpulse-qr.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(activeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#141513]/15 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#141513]/55 block mb-2">
            03 // VECTOR MATRIX
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141513]">
            QR Codes
          </h1>
        </div>
        <p className="text-sm text-[#141513]/65 max-w-sm">
          Generate, preview, and download high-contrast vector QR codes for any link.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Panel */}
        <div className="lg:col-span-7 bg-[#FFFFFF]/85 border border-[#141513]/20 p-6 space-y-6">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label
                htmlFor="qr-url-input"
                className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/65 mb-2"
              >
                Destination or Short URL
              </label>
              <input
                id="qr-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://lnk.pls/launch26"
                className="w-full px-4 py-3 bg-[#F5F6F0] border border-[#141513]/20 text-sm font-mono focus:outline-none focus:border-[#141513] focus:bg-[#FFFFFF] transition-colors"
              />
              {error && <p className="mt-1.5 font-mono text-xs text-red-600">{error}</p>}
            </div>

            <MagneticButton
              type="submit"
              data-cursor="COMPILE"
              className="group relative inline-flex items-center gap-2 px-6 py-3.5 bg-[#141513] text-[#F5F6F0] text-sm font-semibold overflow-hidden cursor-pointer"
            >
              <span className="absolute inset-0 bg-[#C8FF2E] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
              <span className="relative z-10 inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-[#141513]">
                <QrCode className="w-4 h-4" />
                <span>Generate QR Code</span>
              </span>
            </MagneticButton>
          </form>

          {/* Quick Pick from User Links */}
          <div className="pt-5 border-t border-[#141513]/15">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/55 mb-3">
              Or select from your links
            </div>
            <div className="flex flex-wrap gap-2">
              {links.slice(0, 5).map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    const full = `https://${link.shortUrl}`;
                    setUrlInput(full);
                    setActiveUrl(full);
                  }}
                  className="px-3 py-1.5 bg-[#F5F6F0] border border-[#141513]/20 hover:bg-[#141513] hover:text-[#C8FF2E] hover:border-[#141513] font-mono text-xs text-[#141513] transition-colors cursor-pointer"
                >
                  {link.shortUrl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview & Download Panel (Dark Obsidian Card matching homepage) */}
        <div className="lg:col-span-5 bg-[#0E0F0D] text-[#F5F6F0] border border-[#141513] p-6 flex flex-col items-center text-center">
          <div className="w-full flex items-center justify-between border-b border-[#F5F6F0]/12 pb-3 mb-5 font-mono text-[11px] text-[#C8FF2E] tracking-[0.14em]">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#C8FF2E]" />
              LIVE QR PREVIEW
            </span>
            <span className="text-[#F5F6F0]/50">LEVEL H</span>
          </div>

          <div className="p-4 bg-[#F5F6F0] border border-[#F5F6F0]">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code for ${activeUrl}`}
                className="w-52 h-52 object-contain"
              />
            ) : (
              <div className="w-52 h-52 bg-[#F5F6F0] flex items-center justify-center font-mono text-xs text-[#141513]/40">
                Generating...
              </div>
            )}
          </div>

          <p className="mt-4 font-mono text-xs text-[#F5F6F0]/65 break-all max-w-xs">
            {activeUrl}
          </p>

          <div className="mt-6 w-full grid grid-cols-2 gap-3">
            <MagneticButton
              type="button"
              onClick={handleDownloadPng}
              data-cursor="SAVE"
              className="group relative inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#C8FF2E] text-[#141513] font-mono text-xs font-semibold overflow-hidden cursor-pointer"
            >
              <span className="absolute inset-0 bg-[#F5F6F0] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> PNG
              </span>
            </MagneticButton>
            <button
              type="button"
              onClick={handleDownloadSvg}
              data-cursor="SAVE"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-[#F5F6F0]/25 text-[#F5F6F0] hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition-colors font-mono text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> SVG
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyUrl}
            data-cursor="COPY"
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#151714] border border-[#F5F6F0]/15 text-[#F5F6F0]/80 hover:border-[#C8FF2E] hover:text-[#C8FF2E] transition-colors font-mono text-xs cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" /> URL Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Associated URL
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
