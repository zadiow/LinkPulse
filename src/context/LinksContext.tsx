import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

export interface PulseLink {
  id: string;
  originalUrl: string;
  shortUrl: string;
  slug: string;
  isCustom: boolean;
  clicks: number;
  createdAt: string;
  isSample?: boolean;
}

interface LinksContextValue {
  links: PulseLink[];
  createLink: (originalUrl: string, customSlug?: string) => { ok: boolean; link?: PulseLink; error?: string };
  deleteLink: (id: string) => void;
  incrementClick: (id: string) => void;
  totalClicks: number;
}

const SAMPLE_LINKS: PulseLink[] = [
  {
    id: 'sample_1',
    originalUrl: 'https://www.enterprise-analytics.io/campaigns/2026/q4/global-launch?utm_source=newsletter',
    shortUrl: 'lnk.pls/launch26',
    slug: 'launch26',
    isCustom: true,
    clicks: 1420,
    createdAt: '2026-12-18',
    isSample: true,
  },
  {
    id: 'sample_2',
    originalUrl: 'https://docs.linkpulse.io/guides/getting-started-with-edge-routing',
    shortUrl: 'lnk.pls/edge-docs',
    slug: 'edge-docs',
    isCustom: true,
    clicks: 864,
    createdAt: '2026-12-20',
    isSample: true,
  },
  {
    id: 'sample_3',
    originalUrl: 'https://studio.example.com/events/berlin-design-summit-2026',
    shortUrl: 'lnk.pls/ber92k',
    slug: 'ber92k',
    isCustom: false,
    clicks: 319,
    createdAt: '2026-12-22',
    isSample: true,
  },
];

function generateRandomSlug(): string {
  return Math.random().toString(36).substring(2, 8);
}

const LinksContext = createContext<LinksContextValue | null>(null);

export const LinksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const storageKey = `linkpulse_links_${user?.id ?? 'anon'}`;

  const [links, setLinks] = useState<PulseLink[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw) as PulseLink[];
    } catch {
      // ignore storage errors
    }
    return SAMPLE_LINKS;
  });

  const persist = (next: PulseLink[]) => {
    setLinks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const createLink = (originalUrl: string, customSlug?: string) => {
    const trimmed = originalUrl.trim();
    if (!trimmed) {
      return { ok: false, error: 'Please enter a destination URL.' };
    }

    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      new URL(normalized);
    } catch {
      return { ok: false, error: 'Please enter a valid URL (e.g. https://example.com).' };
    }

    const cleanedCustom = customSlug?.trim().replace(/[^a-zA-Z0-9-_]/g, '') ?? '';
    const slug = cleanedCustom || generateRandomSlug();

    if (links.some((l) => l.slug.toLowerCase() === slug.toLowerCase())) {
      return { ok: false, error: `The slug "${slug}" is already in use.` };
    }

    const newLink: PulseLink = {
      id: `lnk_${Date.now()}`,
      originalUrl: normalized,
      shortUrl: `lnk.pls/${slug}`,
      slug,
      isCustom: Boolean(cleanedCustom),
      clicks: 0,
      createdAt: new Date().toISOString().split('T')[0],
      isSample: false,
    };

    persist([newLink, ...links]);
    return { ok: true, link: newLink };
  };

  const deleteLink = (id: string) => {
    persist(links.filter((l) => l.id !== id));
  };

  const incrementClick = (id: string) => {
    persist(links.map((l) => (l.id === id ? { ...l, clicks: l.clicks + 1 } : l)));
  };

  const totalClicks = links.reduce((sum, item) => sum + item.clicks, 0);

  return (
    <LinksContext.Provider value={{ links, createLink, deleteLink, incrementClick, totalClicks }}>
      {children}
    </LinksContext.Provider>
  );
};

export function useLinks(): LinksContextValue {
  const ctx = useContext(LinksContext);
  if (!ctx) {
    throw new Error('useLinks must be used inside LinksProvider');
  }
  return ctx;
}
