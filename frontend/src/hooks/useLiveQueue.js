import { useEffect, useRef, useState, useCallback } from 'react';
import api from '../api/axios';

/**
 * useLiveQueue
 * ------------
 * Keeps the "live wait time" card fresh WITHOUT WebSockets.
 *
 * mode: 'poll' (default) -> plain HTTP GET on a setInterval loop, every
 *       `intervalMs` (default 10000 = 10s), hitting GET /api/queue/live.
 *
 * mode: 'sse' -> opens a single Server-Sent-Events connection to
 *       GET /api/queue/stream and lets the server push updates instead.
 *       Useful if you want push-like behaviour without full WebSockets.
 *
 * Both modes expose the same shape: { stats, isLoading, error, refresh }
 */
const useLiveQueue = ({ mode = 'poll', intervalMs = 10000 } = {}) => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);
  const eventSourceRef = useRef(null);

  const fetchOnce = useCallback(async () => {
    try {
      const { data } = await api.get('/queue/live');
      setStats(data);
      setError('');
    } catch (err) {
      setError('Could not refresh queue status');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (mode === 'sse') {
      const base = api.defaults.baseURL;
      const es = new EventSource(`${base}/queue/stream`);
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setStats(data);
          setIsLoading(false);
          setError('');
        } catch {
          /* ignore malformed frame */
        }
      };

      es.onerror = () => {
        setError('Live connection interrupted, retrying...');
        // EventSource auto-reconnects on its own; nothing else to do here.
      };

      return () => es.close();
    }

    // --- default: HTTP short-polling ---
    fetchOnce(); // fetch immediately on mount so the UI isn't empty
    intervalRef.current = setInterval(fetchOnce, intervalMs);
    return () => clearInterval(intervalRef.current);
  }, [mode, intervalMs, fetchOnce]);

  return { stats, isLoading, error, refresh: fetchOnce };
};

export default useLiveQueue;
