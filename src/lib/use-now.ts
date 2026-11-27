'use client';

import { useEffect, useState } from 'react';

// Current time that only appears after mount (0 during server render), so relative
// times like "5m ago" never cause a hydration mismatch.
export function useNow(intervalMs = 15000): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);
  return now;
}
