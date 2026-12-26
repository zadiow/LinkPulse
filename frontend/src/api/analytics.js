import { apiClient } from './client';

/**
 * Fetch high-level summary metrics for the dashboard or a single link.
 */
export async function getSummary({ range = '7d', linkId } = {}) {
  const params = { range };
  if (linkId) params.link_id = linkId;
  const { data } = await apiClient.get('/analytics/summary', { params });
  return data;
}

/**
 * Fetch clicks-over-time series.
 */
export async function getTimeseries({ range = '7d', groupBy = 'day', linkId } = {}) {
  const params = { range, group_by: groupBy };
  if (linkId) params.link_id = linkId;
  const { data } = await apiClient.get('/analytics/timeseries', { params });
  return data;
}

/**
 * Fetch breakdown by dimension: browser | os | device | country | referrer.
 */
export async function getBreakdown({ dimension, range = '7d', linkId } = {}) {
  const params = { dimension, range };
  if (linkId) params.link_id = linkId;
  const { data } = await apiClient.get('/analytics/breakdown', { params });
  return data;
}

/**
 * Fetch top-performing links for a given range.
 */
export async function getTopLinks({ range = '7d' } = {}) {
  const { data } = await apiClient.get('/analytics/top-links', { params: { range } });
  return data;
}

/**
 * Fetch the most recent click events.
 */
export async function getRecentClicks({ limit = 10, linkId } = {}) {
  const params = { limit };
  if (linkId) params.link_id = linkId;
  const { data } = await apiClient.get('/analytics/recent-clicks', { params });
  return data;
}
