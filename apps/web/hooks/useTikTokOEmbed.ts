import { useEffect, useRef, useState } from 'react';

export type OEmbedResult = {
  thumbnailUrl: string | null;
  title: string | null;
  authorName: string | null;
};

type Status = 'idle' | 'loading' | 'success' | 'error';

const TIKTOK_URL_RE = /tiktok\.com\/.+\/video\/\d+/;

/**
 * Watches a TikTok URL and fetches its oEmbed metadata (thumbnail, title,
 * author) via the internal /api/tiktok-oembed proxy.
 *
 * @param tiktokUrl    The URL string being typed / pasted by the user
 * @param onResolved   Called once when a thumbnail is successfully fetched;
 *                     use this to auto-populate the thumbnailUrl field.
 */
export function useTikTokOEmbed(
  tiktokUrl: string,
  onResolved: (result: OEmbedResult) => void,
) {
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<OEmbedResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetched = useRef('');

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const trimmed = tiktokUrl.trim();

    if (!trimmed || !TIKTOK_URL_RE.test(trimmed)) {
      setStatus('idle');
      setResult(null);
      return;
    }

    if (trimmed === lastFetched.current) return;

    setStatus('loading');

    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/tiktok-oembed?url=${encodeURIComponent(trimmed)}`,
        );
        const data = await res.json();
        if (!res.ok || data.error) throw new Error(data.error ?? 'Failed');

        const resolved: OEmbedResult = {
          thumbnailUrl: data.thumbnailUrl,
          title: data.title,
          authorName: data.authorName,
        };
        lastFetched.current = trimmed;
        setResult(resolved);
        setStatus('success');
        onResolved(resolved);
      } catch {
        setStatus('error');
        setResult(null);
      }
    }, 600); // 600 ms debounce

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // onResolved intentionally omitted — callers should use useCallback or inline
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tiktokUrl]);

  return { status, result };
}
