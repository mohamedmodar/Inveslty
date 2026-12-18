import { useCallback, useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

// Headlines from the backend's /news proxy (Google News RSS, cached server-side).
const memory = new Map();

export default function useNews(topic) {
  const [state, setState] = useState({ items: memory.get(topic) || [], loading: !memory.has(topic), error: null });

  const load = useCallback(
    async (force = false) => {
      if (!force && memory.has(topic)) {
        setState({ items: memory.get(topic), loading: false, error: null });
        return;
      }
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(`${API_BASE_URL}/news?topic=${encodeURIComponent(topic)}`);
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.message || 'The news feed is unavailable right now.');
        memory.set(topic, body.items);
        setState({ items: body.items, loading: false, error: null });
      } catch (err) {
        setState({ items: [], loading: false, error: err.message === 'Failed to fetch' ? 'Headlines could not be loaded. Check that the Investly server is running and try again.' : err.message });
      }
    },
    [topic]
  );

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: () => load(true) };
}
