import { useCallback, useEffect, useState } from 'react';
import {
  getBreakdown,
  getRecentClicks,
  getSummary,
  getTimeseries,
  getTopLinks,
} from '../api/analytics';

/**
 * Fetches analytics summary, timeseries, breakdowns, top links, and recent clicks.
 * Pass `linkId` to scope all analytics to a single link.
 */
export function useAnalytics({ range = '7d', groupBy = 'day', linkId = null } = {}) {
  const [data, setData] = useState({
    summary: null,
    timeseries: [],
    browsers: [],
    os: [],
    devices: [],
    countries: [],
    referrers: [],
    topLinks: [],
    recentClicks: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        summary,
        timeseries,
        browsers,
        os,
        devices,
        countries,
        referrers,
        topLinks,
        recentClicks,
      ] = await Promise.all([
        getSummary({ range, linkId }),
        getTimeseries({ range, groupBy, linkId }),
        getBreakdown({ dimension: 'browser', range, linkId }),
        getBreakdown({ dimension: 'os', range, linkId }),
        getBreakdown({ dimension: 'device', range, linkId }),
        getBreakdown({ dimension: 'country', range, linkId }),
        getBreakdown({ dimension: 'referrer', range, linkId }),
        linkId ? Promise.resolve([]) : getTopLinks({ range }),
        getRecentClicks({ limit: 10, linkId }),
      ]);

      setData({
        summary,
        timeseries: Array.isArray(timeseries) ? timeseries : [],
        browsers: Array.isArray(browsers) ? browsers : [],
        os: Array.isArray(os) ? os : [],
        devices: Array.isArray(devices) ? devices : [],
        countries: Array.isArray(countries) ? countries : [],
        referrers: Array.isArray(referrers) ? referrers : [],
        topLinks: Array.isArray(topLinks) ? topLinks : [],
        recentClicks: Array.isArray(recentClicks) ? recentClicks : [],
      });
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [range, groupBy, linkId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    ...data,
    loading,
    error,
    refetch: fetchAll,
  };
}
