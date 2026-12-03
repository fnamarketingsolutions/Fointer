import { lazy } from 'react';

const isChunkError = (error) => {
  const message = String(error?.message || error || '');
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Loading chunk [\d]+ failed/i.test(message) ||
    error?.name === 'ChunkLoadError'
  );
};

/**
 * lazy() wrapper that retries once, then hard-reloads on chunk mismatch.
 * Stops blank screens after deploys when old HTML requests deleted assets.
 */
export const lazyWithRetry = (importer, { retries = 1 } = {}) =>
  lazy(async () => {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await importer();
      } catch (error) {
        lastError = error;
        if (!isChunkError(error) || attempt === retries) break;
        await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }

    if (isChunkError(lastError) && typeof window !== 'undefined') {
      const key = 'fointer_chunk_reload';
      const already = sessionStorage.getItem(key);
      if (!already) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      sessionStorage.removeItem(key);
    }

    throw lastError;
  });
