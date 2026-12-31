'use client';

import { useEffect, useState } from 'react';

/** Asks the real Express API, so the claim beside it can be checked. */
export function ApiStatus() {
  const [status, setStatus] = useState('Checking the API…');
  const [ok, setOk] = useState<boolean>();

  useEffect(() => {
    const controller = new AbortController();
    const started = performance.now();
    fetch('/api/health', { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`Health check returned ${res.status}`);
        setOk(true);
        setStatus(`API online, answered in ${Math.round(performance.now() - started)} ms`);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setOk(false);
        setStatus('API not reachable right now');
      });
    return () => controller.abort();
  }, []);

  return (
    <span className="api-status" data-ok={ok} role="status">
      {status}
    </span>
  );
}
