import { apiClient } from './client';

/**
 * Fetch all links belonging to the signed-in user.
 */
export async function getLinks(params = {}) {
  const { data } = await apiClient.get('/links', { params });
  return data;
}

/**
 * Fetch a single link by ID.
 */
export async function getLinkById(id) {
  const { data } = await apiClient.get(`/links/${encodeURIComponent(id)}`);
  return data;
}

/**
 * Create a new shortened link.
 */
export async function createLink(payload) {
  const { data } = await apiClient.post('/links', payload);
  return data;
}

/**
 * Partially update a link (destination, expiry, maxClicks, status).
 */
export async function updateLink(id, payload) {
  const { data } = await apiClient.patch(`/links/${encodeURIComponent(id)}`, payload);
  return data;
}

/**
 * Delete a link permanently.
 */
export async function deleteLink(id) {
  const { data } = await apiClient.delete(`/links/${encodeURIComponent(id)}`);
  return data;
}

/**
 * Check whether a custom alias is available.
 */
export async function checkAlias(alias) {
  const { data } = await apiClient.get('/links/check-alias', {
    params: { alias },
  });
  return data;
}
