import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy, ExternalLink, Link2, MousePointerClick } from 'lucide-react';
import { useLinks, PulseLink } from '../../context/LinksContext';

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
      {/* Main Shortener Card */}
      <section className="bg-[#FFFFFF] border border-[#141513]/12 rounded-lg p-6 sm:p-8 shadow-xs">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141513]">
            Create a new link
          </h1>
          <p className="text-sm text-[#141513]/60 mt-1">
            Paste a long destination URL and optionally customize its short slug.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="dash-original-url"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#141513]/65 mb-2"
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
              className="w-full px-4 py-3.5 bg-[#F7F8F4] border border-[#141513]/15 rounded-md text-base text-[#141513] placeholder:text-[#141513]/35 focus:outline-none focus:border-[#141513] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-8">
              <label
                htmlFor="dash-custom-slug"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#141513]/65 mb-2"
              >
                Custom back-half (optional)
              </label>
              <div className="flex items-center bg-[#F7F8F4] border border-[#141513]/15 rounded-md focus-within:border-[#141513] focus-within:bg-[#FFFFFF]">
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
              <button
                type="submit"
                className="w-full py-3.5 px-6 bg-[#141513] text-[#F5F6F0] hover:bg-[#C8FF2E] hover:text-[#141513] transition-colors rounded-md font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Shorten link</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-red-600">{error}</p>
          )}
        </form>

        {/* Generated Link Banner */}
        {created && (
          <div className="mt-6 p-4 bg-[#F7F8F4] border border-[#141513]/15 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C8FF2E] ring-1 ring-[#141513]/30" />
                <span className="font-mono text-sm font-semibold text-[#141513]">
                  {created.shortUrl}
                </span>
              </div>
              <p className="font-mono text-xs text-[#141513]/55 truncate mt-1">
                {created.originalUrl}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(created.id, created.shortUrl)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#C8FF2E] text-[#141513] rounded-md font-mono text-xs font-semibold hover:bg-[#d8ff66] transition-colors shrink-0"
            >
              {copiedId === created.id ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy link
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* Summary Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF] border border-[#141513]/12 rounded-lg p-5 flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#141513]/55">
              Total links created
            </div>
            <div className="font-display text-3xl font-bold text-[#141513] mt-1">
              {links.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F7F8F4] border border-[#141513]/10 flex items-center justify-center">
            <Link2 className="w-5 h-5 text-[#141513]/70" />
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#141513]/12 rounded-lg p-5 flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#141513]/55">
              Total clicks
            </div>
            <div className="font-display text-3xl font-bold text-[#141513] mt-1">
              {totalClicks.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F7F8F4] border border-[#141513]/10 flex items-center justify-center">
            <MousePointerClick className="w-5 h-5 text-[#141513]/70" />
          </div>
        </div>
      </section>

      {/* Recent Links */}
      <section className="bg-[#FFFFFF] border border-[#141513]/12 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#141513]/10 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#141513]">
            Recent links
          </h2>
          <Link
            to="/app/links"
            className="font-mono text-xs text-[#141513]/65 hover:text-[#141513] underline"
          >
            View all
          </Link>
        </div>

        <div className="divide-y divide-[#141513]/10">
          {recentLinks.map((item) => (
            <div
              key={item.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7F8F4]/60 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#141513]">
                    {item.shortUrl}
                  </span>
                  {item.isCustom && (
                    <span className="font-mono text-[10px] px-2 py-0.5 bg-[#C8FF2E]/50 text-[#141513] rounded-sm">
                      CUSTOM
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#141513]/55 truncate mt-0.5 max-w-xl">
                  {item.originalUrl}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-xs text-[#141513]/60">
                  {item.clicks.toLocaleString()} clicks
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.shortUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#141513]/15 rounded-md font-mono text-xs hover:border-[#141513] transition-colors"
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
                  className="p-1.5 text-[#141513]/50 hover:text-[#141513]"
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
