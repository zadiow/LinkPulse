import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, ExternalLink, Link2, MousePointerClick } from 'lucide-react';
import { useLinks, PulseLink } from '../../context/LinksContext';
import { MagneticButton } from '../../components/MagneticButton';

export const ShortenerPage: React.FC = () => {
  const { links, createLink, totalClicks } = useLinks();

  const [originalUrl, setOriginalUrl] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<PulseLink | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = createLink(originalUrl, customSlug);
    if (!res.ok || !res.link) {
      setError(res.error ?? 'Could not create short link.');
      return;
    }
    setCreated(res.link);
    setOriginalUrl('');
    setCustomSlug('');
  };

  const handleCopy = (id: string, shortUrl: string) => {
    navigator.clipboard?.writeText(`https://${shortUrl}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const recentLinks = links.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="border-b border-[#141513]/15 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#141513]/55 block mb-2">
            01 // SIGNAL SHORTENER
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141513]">
            Create a new link
          </h1>
        </div>
        <p className="text-sm text-[#141513]/65 max-w-sm">
          Paste a long destination URL and optionally customize its short slug.
        </p>
      </div>

      {/* Main Shortener Card */}
      <section className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-6 sm:p-8 shadow-[4px_4px_0px_rgba(20,21,19,0.08)]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="dash-original-url"
              className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/65 mb-2"
            >
              Destination URL
            </label>
            <input
              id="dash-original-url"
              type="text"
              value={originalUrl}
              onChange={(e) => {
                setOriginalUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="https://example.com/my-long-campaign-url"
              className="w-full px-4 py-3.5 bg-[#F5F6F0] border border-[#141513]/20 text-base font-mono text-[#141513] placeholder:text-[#141513]/35 focus:outline-none focus:border-[#141513] focus:bg-[#FFFFFF] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-8">
              <label
                htmlFor="dash-custom-slug"
                className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/65 mb-2"
              >
                Custom back-half (optional)
              </label>
              <div className="flex items-center bg-[#F5F6F0] border border-[#141513]/20 focus-within:border-[#141513] focus-within:bg-[#FFFFFF] transition-colors">
                <span className="pl-4 pr-2 py-3 font-mono text-sm text-[#141513]/50 select-none">
                  lnk.pls/
                </span>
                <input
                  id="dash-custom-slug"
                  type="text"
                  value={customSlug}
                  onChange={(e) =>
                    setCustomSlug(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))
                  }
                  placeholder="my-custom-slug"
                  className="w-full pr-4 py-3 bg-transparent font-mono text-sm text-[#141513] placeholder:text-[#141513]/35 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <MagneticButton
                type="submit"
                data-cursor="SHORTEN"
                className="group relative w-full py-3.5 px-6 bg-[#141513] text-[#F5F6F0] font-semibold text-sm flex items-center justify-center gap-2 overflow-hidden cursor-pointer"
              >
                <span className="absolute inset-0 bg-[#C8FF2E] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
                <span className="relative z-10 flex items-center gap-2 transition-colors duration-300 group-hover:text-[#141513]">
                  <span>Shorten link</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </MagneticButton>
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-red-600">{error}</p>
          )}
        </form>

        {/* Generated Link Banner */}
        {created && (
          <div className="mt-6 p-4 bg-[#0E0F0D] text-[#F5F6F0] border border-[#141513] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C8FF2E]" />
                <span className="font-mono text-sm font-semibold text-[#C8FF2E]">
                  {created.shortUrl}
                </span>
              </div>
              <p className="font-mono text-xs text-[#F5F6F0]/55 truncate mt-1">
                {created.originalUrl}
              </p>
            </div>

            <MagneticButton
              type="button"
              onClick={() => handleCopy(created.id, created.shortUrl)}
              data-cursor="COPY"
              className="group relative inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#C8FF2E] text-[#141513] font-mono text-xs font-semibold overflow-hidden shrink-0 cursor-pointer"
            >
              <span className="absolute inset-0 bg-[#F5F6F0] translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {copiedId === created.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy link
                  </>
                )}
              </span>
            </MagneticButton>
          </div>
        )}
      </section>

      {/* Summary Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-5 flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/55">
              Total links created
            </div>
            <div className="font-display text-3xl font-bold text-[#141513] mt-1">
              {links.length}
            </div>
          </div>
          <div className="w-10 h-10 bg-[#0E0F0D] text-[#C8FF2E] flex items-center justify-center">
            <Link2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-5 flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#141513]/55">
              Total clicks
            </div>
            <div className="font-display text-3xl font-bold text-[#141513] mt-1">
              {totalClicks.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 bg-[#0E0F0D] text-[#C8FF2E] flex items-center justify-center">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Recent Links */}
      <section className="bg-[#FFFFFF]/85 border border-[#141513]/20 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#141513]/15 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight text-[#141513]">
            Recent links
          </h2>
          <Link
            to="/app/links"
            className="font-mono text-xs uppercase tracking-[0.12em] text-[#141513]/70 hover:text-[#141513] underline"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-[#141513]/15">
          {recentLinks.map((item) => (
            <div
              key={item.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#141513]/[0.025] transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#141513]">
                    {item.shortUrl}
                  </span>
                  {item.isCustom && (
                    <span className="font-mono text-[10px] font-semibold tracking-[0.12em] px-2 py-0.5 bg-[#C8FF2E] text-[#141513]">
                      CUSTOM
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#141513]/55 truncate mt-0.5 max-w-xl">
                  {item.originalUrl}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xs text-[#141513]/60 tabular-nums">
                  {item.clicks.toLocaleString()} clicks
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.shortUrl)}
                  data-cursor="COPY"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#141513]/20 font-mono text-xs hover:bg-[#141513] hover:text-[#C8FF2E] hover:border-[#141513] transition-colors cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
                <a
                  href={item.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${item.originalUrl}`}
                  className="p-1.5 border border-transparent hover:border-[#141513]/20 text-[#141513]/55 hover:text-[#141513] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
