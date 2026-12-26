import { useCallback, useEffect, useState } from 'react';
import {
  createLink as apiCreateLink,
  deleteLink as apiDeleteLink,
  getLinks as apiGetLinks,
  updateLink as apiUpdateLink,
} from '../api/links';

/**
 * Small store-like hook for loading and mutating the user's links.
 */
export function useLinks() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLinks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGetLinks();
      setLinks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to load links.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const createLink = useCallback(async (payload) => {
    const created = await apiCreateLink(payload);
    setLinks((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateLink = useCallback(async (id, payload) => {
    const updated = await apiUpdateLink(id, payload);
    setLinks((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const deleteLink = useCallback(async (id) => {
    await apiDeleteLink(id);
    setLinks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    links,
    loading,
    error,
    refetch: fetchLinks,
    createLink,
    updateLink,
    deleteLink,
  };
}
