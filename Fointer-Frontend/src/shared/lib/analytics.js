import api from '../services/http/client';

const SESSION_KEY = 'fo_analytics_sid';
const PLATFORM = 'web';
const HEARTBEAT_MS = 30_000;
const MAX_HEARTBEAT_MS = 60_000;

const makeSessionId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
};

export const getAnalyticsSessionId = () => {
  if (typeof window === 'undefined') return null;
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id || id.length < 8) {
      id = makeSessionId().slice(0, 64);
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return makeSessionId().slice(0, 64);
  }
};

let lastTrackedPath = '';
let lastTrackedAt = 0;
let activePath = '';
let segmentStartedAt = 0;
let heartbeatTimer = null;
let listenersBound = false;

const postCollect = (payload) => {
  api.post('/analytics/collect', payload).catch(() => {});
};

const flushHeartbeat = (force = false) => {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden' && !force) {
    return;
  }
  if (!activePath || !segmentStartedAt) return;

  const sessionId = getAnalyticsSessionId();
  if (!sessionId) return;

  const now = Date.now();
  const durationMs = Math.min(now - segmentStartedAt, MAX_HEARTBEAT_MS);
  segmentStartedAt = now;
  if (durationMs < 1000) return;

  postCollect({
    type: 'heartbeat',
    path: activePath,
    platform: PLATFORM,
    sessionId,
    durationMs,
  });
};

const clearHeartbeat = () => {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
};

const startHeartbeat = (path) => {
  if (activePath && activePath !== path) {
    flushHeartbeat(true);
  }
  activePath = path;
  segmentStartedAt = Date.now();
  clearHeartbeat();
  heartbeatTimer = setInterval(() => flushHeartbeat(false), HEARTBEAT_MS);
};

const bindLifecycleListeners = () => {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushHeartbeat(true);
    } else if (document.visibilityState === 'visible' && activePath) {
      segmentStartedAt = Date.now();
    }
  });

  window.addEventListener('pagehide', () => {
    flushHeartbeat(true);
  });
};

export const trackPageView = (path) => {
  if (typeof window === 'undefined') return;

  const cleanPath = String(path || window.location.pathname || '/').trim() || '/';
  const now = Date.now();
  if (cleanPath === lastTrackedPath && now - lastTrackedAt < 800) {
    startHeartbeat(cleanPath);
    return;
  }
  lastTrackedPath = cleanPath;
  lastTrackedAt = now;

  const sessionId = getAnalyticsSessionId();
  if (!sessionId) return;

  bindLifecycleListeners();

  postCollect({
    type: 'pageview',
    path: cleanPath,
    platform: PLATFORM,
    sessionId,
    referrer: document.referrer || '',
  });

  startHeartbeat(cleanPath);
};
