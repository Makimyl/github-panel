import { useCallback, useEffect, useRef, useState } from 'react';
import { getRepoReadme } from '../services/github';

const readmeCache = new Map<string, string>();

export function useReadme(owner: string, repo: string, enabled: boolean) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchReadme = useCallback(async () => {
    const key = `${owner}/${repo}`;
    const cached = readmeCache.get(key);
    if (cached) {
      setContent(cached);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const text = await getRepoReadme(owner, repo);
      readmeCache.set(key, text);
      setContent(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load README');
    } finally {
      setLoading(false);
    }
  }, [owner, repo]);

  useEffect(() => {
    if (!enabled) return;
    fetchReadme();
    return () => {
      abortRef.current?.abort();
    };
  }, [enabled, fetchReadme]);

  return { content, loading, error };
}
