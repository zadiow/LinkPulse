const MOCK_STORAGE_KEY = 'linkpulse_workspace_mock_links_v1';
const DELAY_MS = 280;

/**
 * Seed links with realistic click counts, statuses, and quotas.
 */
function buildSeedLinks() {
  const now = Date.now();
  const daysAgo = (d) => new Date(now - d * 86400000).toISOString();
  const daysAhead = (d) => new Date(now + d * 86400000).toISOString();

  return [
    {
      id: 'lnk_launch26',
      alias: 'launch26',
      destinationUrl: 'https://www.enterprise-analytics.io/campaigns/2026/q4/global-launch?utm_source=newsletter',
      clicks: 73,
      maxClicks: 100,
      expiresAt: daysAhead(14),
      status: 'ACTIVE',
      createdAt: daysAgo(12),
    },
    {
      id: 'lnk_docs',
      alias: 'api-docs',
      destinationUrl: 'https://docs.linkpulse.dev/v2/getting-started/quickstart-guide',
      clicks: 412,
      maxClicks: null,
      expiresAt: null,
      status: 'ACTIVE',
      createdAt: daysAgo(29),
    },
    {
      id: 'lnk_webinar',
      alias: 'webinar-q1',
      destinationUrl: 'https://events.acme.co/webinars/realtime-edge-telemetry-2026',
      clicks: 150,
      maxClicks: 150,
      expiresAt: daysAhead(5),
      status: 'QUOTA_REACHED',
      createdAt: daysAgo(8),
    },
    {
      id: 'lnk_pricing',
      alias: 'pricing',
      destinationUrl: 'https://www.enterprise-analytics.io/pricing?tier=pro&annual=true',
      clicks: 289,
      maxClicks: 500,
      expiresAt: daysAhead(3),
      status: 'ACTIVE',
      createdAt: daysAgo(18),
    },
    {
      id: 'lnk_promo',
      alias: 'blackfriday',
      destinationUrl: 'https://store.example.com/promotions/seasonal-bundle-offer',
      clicks: 640,
      maxClicks: 1000,
      expiresAt: daysAgo(2),
      status: 'EXPIRED_BY_DATE',
      createdAt: daysAgo(40),
    },
    {
      id: 'lnk_beta',
      alias: 'beta-invite',
      destinationUrl: 'https://beta.product.io/invite/early-access-cohort-04',
      clicks: 19,
      maxClicks: 50,
      expiresAt: daysAhead(21),
      status: 'DISABLED',
      createdAt: daysAgo(5),
    },
  ];
}

function readMockLinks() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to seed links
  }
  const seed = buildSeedLinks();
  saveMockLinks(seed);
  return seed;
}

function saveMockLinks(links) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(links));
  } catch {
    // Ignore quota errors
  }
}

function computeStatus(link) {
  if (link.status === 'DISABLED') return 'DISABLED';
  if (link.expiresAt && new Date(link.expiresAt).getTime() <= Date.now()) {
    return 'EXPIRED_BY_DATE';
  }
  if (link.maxClicks && link.clicks >= link.maxClicks) {
    return 'QUOTA_REACHED';
  }
  return 'ACTIVE';
}

function delay(ms = DELAY_MS) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function makeError(status, message, field) {
  const err = new Error(message);
  err.response = {
    status,
    data: { detail: message, field },
  };
  return err;
}

function generateAlias(existing) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let candidate = '';
  for (let attempt = 0; attempt < 20; attempt += 1) {
    candidate = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    if (!existing.has(candidate)) return candidate;
  }
  return `lp${Date.now().toString(36).slice(-5)}`;
}

// Deterministic pseudo-random helper for realistic analytics charts
function seededRand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function rangeMultiplier(range) {
  if (range === '24h') return 0.14;
  if (range === '7d') return 0.45;
  return 1;
}

function getFilteredLinks(linkId) {
  const links = readMockLinks().map((l) => ({ ...l, status: computeStatus(l) }));
  if (!linkId) return links;
  return links.filter((l) => l.id === linkId);
}

function buildTimeseries(range = '7d', groupBy = 'day', linkId = null) {
  const links = getFilteredLinks(linkId);
  const baseClicks = links.reduce((sum, l) => sum + l.clicks, 0);
  const count = groupBy === 'hour' ? (range === '24h' ? 24 : 24) : range === '24h' ? 1 : range === '7d' ? 7 : 30;
  const seedOffset = linkId ? linkId.length * 17 : 7;
  const now = new Date();
  const points = [];

  for (let i = count - 1; i >= 0; i -= 1) {
    const dt = new Date(now);
    let label;
    if (groupBy === 'hour') {
      dt.setHours(now.getHours() - i);
      label = `${String(dt.getHours()).padStart(2, '0')}:00`;
    } else {
      dt.setDate(now.getDate() - i);
      label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    const noise = 0.55 + seededRand(i + seedOffset) * 0.9;
    const avg = Math.max(1, (baseClicks * rangeMultiplier(range)) / Math.max(1, count));
    points.push({
      label,
      clicks: baseClicks === 0 ? 0 : Math.max(0, Math.round(avg * noise)),
    });
  }

  return points;
}

const BREAKDOWN_TEMPLATES = {
  browser: [
    { name: 'Chrome', share: 0.48 },
    { name: 'Safari', share: 0.24 },
    { name: 'Firefox', share: 0.14 },
    { name: 'Edge', share: 0.1 },
    { name: 'Other', share: 0.04 },
  ],
  os: [
    { name: 'macOS', share: 0.34 },
    { name: 'Windows', share: 0.29 },
    { name: 'iOS', share: 0.2 },
    { name: 'Android', share: 0.12 },
    { name: 'Linux', share: 0.05 },
  ],
  device: [
    { name: 'Desktop', share: 0.62 },
    { name: 'Mobile', share: 0.31 },
    { name: 'Tablet', share: 0.07 },
  ],
  country: [
    { name: 'United States', code: 'US', flag: '🇺🇸', share: 0.36 },
    { name: 'Germany', code: 'DE', flag: '🇩🇪', share: 0.16 },
    { name: 'United Kingdom', code: 'GB', flag: '🇬🇧', share: 0.14 },
    { name: 'France', code: 'FR', flag: '🇫🇷', share: 0.11 },
    { name: 'Canada', code: 'CA', flag: '🇨🇦', share: 0.09 },
    { name: 'Japan', code: 'JP', flag: '🇯🇵', share: 0.07 },
    { name: 'Other', code: 'OT', flag: '🌍', share: 0.07 },
  ],
  referrer: [
    { name: 'Direct', share: 0.38 },
    { name: 'Newsletter', share: 0.24 },
    { name: 'X / Twitter', share: 0.16 },
    { name: 'LinkedIn', share: 0.12 },
    { name: 'GitHub', share: 0.1 },
  ],
};

function buildBreakdown(dimension, range = '7d', linkId = null) {
  const links = getFilteredLinks(linkId);
  const total = Math.round(links.reduce((sum, l) => sum + l.clicks, 0) * rangeMultiplier(range));
  const template = BREAKDOWN_TEMPLATES[dimension] ?? BREAKDOWN_TEMPLATES.browser;
  const seedBase = dimension.length * 13 + (linkId ? linkId.length * 7 : 3);

  return template.map((entry, idx) => {
    const jitter = 0.85 + seededRand(seedBase + idx) * 0.3;
    return {
      ...entry,
      value: total === 0 ? 0 : Math.max(1, Math.round(total * entry.share * jitter)),
    };
  });
}

function buildRecentClicks(limit = 10, linkId = null) {
  const links = getFilteredLinks(linkId);
  if (links.length === 0) return [];
  const countries = BREAKDOWN_TEMPLATES.country.filter((c) => c.code !== 'OT');
  const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
  const devices = ['Desktop', 'Mobile', 'Tablet'];
  const referrers = ['Direct', 'Newsletter', 'X / Twitter', 'LinkedIn', 'GitHub'];
  const now = Date.now();

  return Array.from({ length: limit }).map((_, idx) => {
    const link = links[idx % links.length];
    const country = countries[idx % countries.length];
    return {
      id: `clk_${idx}_${link.id}`,
      linkId: link.id,
      alias: link.alias,
      timestamp: new Date(now - (idx * 7 + 2) * 60000).toISOString(),
      country: country.name,
      flag: country.flag,
      browser: browsers[idx % browsers.length],
      device: devices[idx % devices.length],
      referrer: referrers[idx % referrers.length],
    };
  });
}

/**
 * Custom Axios adapter used when VITE_USE_MOCK=true.
 * Routes every expected FastAPI endpoint to local mock data with a short delay.
 */
export async function mockAdapter(config) {
  await delay();

  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '';
  const [pathPart, queryPart] = rawUrl.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const params = new URLSearchParams(queryPart || '');

  if (config.params && typeof config.params === 'object') {
    Object.entries(config.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v));
      }
    });
  }

  const body =
    typeof config.data === 'string' && config.data.length > 0
      ? JSON.parse(config.data)
      : config.data || {};

  const ok = (data, status = 200) => ({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  });

  // GET /links/check-alias?alias=
  if (method === 'get' && path === '/links/check-alias') {
    const alias = (params.get('alias') || '').trim().toLowerCase();
    const links = readMockLinks();
    const taken = links.some((l) => l.alias.toLowerCase() === alias);
    return ok({ alias, available: !taken });
  }

  // GET /links
  if (method === 'get' && path === '/links') {
    const links = readMockLinks().map((l) => ({ ...l, status: computeStatus(l) }));
    return ok(links);
  }

  // POST /links
  if (method === 'post' && path === '/links') {
    const links = readMockLinks();
    const existingAliases = new Set(links.map((l) => l.alias.toLowerCase()));
    const rawAlias = (body.alias || '').trim();
    const alias = rawAlias || generateAlias(existingAliases);

    if (existingAliases.has(alias.toLowerCase())) {
      throw makeError(409, 'This custom alias is already taken.', 'alias');
    }

    const newLink = {
      id: `lnk_${Date.now()}`,
      alias,
      destinationUrl: body.destinationUrl.trim(),
      clicks: 0,
      maxClicks: body.maxClicks ? Number(body.maxClicks) : null,
      expiresAt: body.expiresAt || null,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    const next = [newLink, ...links];
    saveMockLinks(next);
    return ok(newLink, 201);
  }

  // /links/:id
  const linkMatch = path.match(/^\/links\/([^/]+)$/);
  if (linkMatch) {
    const id = decodeURIComponent(linkMatch[1]);
    const links = readMockLinks();
    const idx = links.findIndex((l) => l.id === id);

    if (idx === -1) {
      throw makeError(404, 'Link not found.');
    }

    if (method === 'get') {
      return ok({ ...links[idx], status: computeStatus(links[idx]) });
    }

    if (method === 'patch') {
      const updated = {
        ...links[idx],
        ...body,
      };
      if (body.status === 'ACTIVE') {
        updated.status = 'ACTIVE';
      } else if (body.status === 'DISABLED') {
        updated.status = 'DISABLED';
      }
      updated.status = computeStatus(updated);
      const next = [...links];
      next[idx] = updated;
      saveMockLinks(next);
      return ok(updated);
    }

    if (method === 'delete') {
      saveMockLinks(links.filter((l) => l.id !== id));
      return ok({ deleted: true, id });
    }
  }

  // GET /analytics/summary?range=
  if (method === 'get' && path === '/analytics/summary') {
    const range = params.get('range') || '7d';
    const linkId = params.get('link_id') || null;
    const links = getFilteredLinks(linkId);
    const totalClicksRaw = links.reduce((sum, l) => sum + l.clicks, 0);
    const totalClicks = Math.round(totalClicksRaw * rangeMultiplier(range));
    const activeLinks = links.filter((l) => l.status === 'ACTIVE').length;
    const clicksToday = Math.round(totalClicksRaw * 0.08);
    const expiringSoon = links.filter((l) => {
      if (!l.expiresAt || l.status !== 'ACTIVE') return false;
      const diff = new Date(l.expiresAt).getTime() - Date.now();
      return diff > 0 && diff <= 7 * 86400000;
    }).length;

    return ok({
      totalClicks,
      changePct: totalClicks === 0 ? 0 : 14.8,
      activeLinks,
      clicksToday,
      expiringSoon,
      hasAnyClicks: totalClicksRaw > 0,
    });
  }

  // GET /analytics/timeseries?range=&group_by=&link_id=
  if (method === 'get' && path === '/analytics/timeseries') {
    const range = params.get('range') || '7d';
    const groupBy = params.get('group_by') || 'day';
    const linkId = params.get('link_id') || null;
    return ok(buildTimeseries(range, groupBy, linkId));
  }

  // GET /analytics/breakdown?dimension=&range=&link_id=
  if (method === 'get' && path === '/analytics/breakdown') {
    const dimension = params.get('dimension') || 'browser';
    const range = params.get('range') || '7d';
    const linkId = params.get('link_id') || null;
    return ok(buildBreakdown(dimension, range, linkId));
  }

  // GET /analytics/top-links?range=
  if (method === 'get' && path === '/analytics/top-links') {
    const range = params.get('range') || '7d';
    const mult = rangeMultiplier(range);
    const links = getFilteredLinks(null)
      .map((l) => ({
        id: l.id,
        alias: l.alias,
        destinationUrl: l.destinationUrl,
        clicks: Math.round(l.clicks * mult),
        status: l.status,
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5);
    return ok(links);
  }

  // GET /analytics/recent-clicks?limit=&link_id=
  if (method === 'get' && path === '/analytics/recent-clicks') {
    const limit = Number(params.get('limit') || 10);
    const linkId = params.get('link_id') || null;
    return ok(buildRecentClicks(limit, linkId));
  }

  throw makeError(404, `Mock endpoint not implemented: ${method.toUpperCase()} ${path}`);
}
