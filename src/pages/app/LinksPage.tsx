import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Copy, Search, Trash2 } from 'lucide-react';
import { useLinks } from '../../context/LinksContext';

export const LinksPage: React.FC = () => {
  const { links, deleteLink } = useLinks();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [filter, setFilter] = useState<'all' | 'custom' | 'auto'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  const filtered = links.filter((link) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'custom' && link.isCustom) ||
      (filter === 'auto' && !link.isCustom);

    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      link.shortUrl.toLowerCase().includes(q) ||
      link.originalUrl.toLowerCase().includes(q);

    return matchesFilter && matchesQuery;
  });

  const handleCopy = (id: string, shortUrl: string) => {
    navigator.clipboard?.writeText(`https://${shortUrl}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#141513]/15 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#141513]/55 block mb-2">
            02 // LINK REGISTRY
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141513]">
            Links
          </h1>
          <p className="text-sm text-[#141513]/65 mt-1">
            View, search, copy, and manage all your shortened URLs.
          </p>
        </div>
        <div className="font-mono text-xs px-2.5 py-1 bg-[#0E0F0D] text-[#C8FF2E]">
          {filtered.length} / {links.length} ACTIVE
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#141513]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by short URL or destination..."
            className="w-full pl-9 pr-3 py-2 bg-[#F5F6F0] border border-[#141513]/20 font-mono text-sm focus:outline-none focus:border-[#141513] focus:bg-[#FFFFFF]"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#F5F6F0] p-1 border border-[#141513]/20">
          {(['all', 'custom', 'auto'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 font-mono text-xs uppercase transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-[#0E0F0D] text-[#C8FF2E] font-semibold'
                  : 'text-[#141513]/65 hover:text-[#141513]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Links Table */}
      <div className="bg-[#FFFFFF]/85 border border-[#141513]/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#141513]/15 bg-[#0E0F0D] font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F6F0]/75">
                <th className="py-3.5 px-5 font-medium">Short URL</th>
                <th className="py-3.5 px-5 font-medium">Original URL</th>
                <th className="py-3.5 px-5 font-medium">Created</th>
                <th className="py-3.5 px-5 font-medium">Clicks</th>
                <th className="py-3.5 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141513]/15 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#141513]/55 font-mono text-xs">
                    No links match your search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((link) => (
                  <tr key={link.id} className="hover:bg-[#141513]/[0.025] transition-colors">
                    <td className="py-4 px-5 font-mono font-semibold text-[#141513]">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#C8FF2E] ring-1 ring-[#141513]/30" />
                        <span>{link.shortUrl}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-[#141513]/65 max-w-[280px] truncate">
                      {link.originalUrl}
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-[#141513]/55">
                      {link.createdAt}
                    </td>
                    <td className="py-4 px-5 font-mono text-xs font-semibold text-[#141513] tabular-nums">
                      {link.clicks.toLocaleString()}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(link.id, link.shortUrl)}
                          data-cursor="COPY"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#141513]/20 font-mono text-xs hover:bg-[#141513] hover:text-[#C8FF2E] hover:border-[#141513] transition-colors cursor-pointer"
                        >
                          {copiedId === link.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLink(link.id)}
                          aria-label={`Delete ${link.shortUrl}`}
                          className="p-1.5 border border-[#141513]/20 text-[#141513]/55 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
