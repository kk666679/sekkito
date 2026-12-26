import { useCallback, useEffect, useState } from "react";

export function useResource<T>(
  key: string,
  opts: {
    load: () => Promise<T>;
    fallback: T;
    cacheRead: () => Promise<T | null>;
    cacheWrite: (v: T) => Promise<void>;
  },
) {
  const [data, setData] = useState<T>(opts.fallback);
  const [fromCache, setDariCache] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const cached = await opts.cacheRead();
      if (cached) {
        setData(cached);
        setDariCache(true);
      }
      const fresh = await opts.load();
      setData(fresh);
      setDariCache(false);
      void opts.cacheWrite(fresh);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
    // opts are intentionally captured by key; key must change when inputs change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void run();
  }, [run]);

  return { data, loading, error, fromCache, refetch: run };
}
