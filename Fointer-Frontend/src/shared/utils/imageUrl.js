/**
 * Resize/optimize remote images before they hit the device.
 *
 * Providers (via Vite env):
 * - cloudflare: https://CDN/cdn-cgi/image/width=W,quality=Q,format=auto/<source>
 * - imgproxy:   https://CDN/insecure/rs:fit:W:0/q:Q/plain/<urlencoded source>
 * - query:      https://CDN/<key>?w=W&q=Q&format=auto  (custom CloudFront/imgix-style)
 * - host:       swap S3/media host → CDN host (edge cache only, no resize)
 *
 * Env:
 * - VITE_MEDIA_ORIGIN       public S3/CloudFront origin that stores originals
 *                           e.g. https://bucket.s3.eu-west-1.amazonaws.com
 *                           or   https://cdn.fointer.com
 * - VITE_IMAGE_CDN_BASE     resize/CDN front door (Cloudflare zone / imgproxy)
 *                           e.g. https://media.fointer.com
 * - VITE_IMAGE_RESIZE_PROVIDER  cloudflare | imgproxy | query | host | none
 * - VITE_IMAGE_QUALITY      1–100 (default 75)
 */

const VIDEO_HINT = /\/video\/upload\/|\.(mp4|webm|mov|m4v|mkv)(?:$|\?)/i;
const FOINTER_KEY = /^fointer\//;
const ORIGINAL_IMAGE_KEY =
  /^(?<dir>(?:.*\/)?)(?<id>[a-f0-9]{32})\.(?<ext>jpe?g|png|webp)$/i;
const VARIANT_WIDTHS = [360, 720, 1080];

const pickVariantWidth = (requestedWidth) => {
  const want = Math.max(64, Math.round(Number(requestedWidth) || 800));
  for (const size of VARIANT_WIDTHS) {
    if (size >= want) return size;
  }
  return VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
};

/** Prefer stored WebP siblings when no live resize CDN is configured. */
const variantPathRewrite = (parsed, width) => {
  const path = decodeURIComponent(parsed.pathname || "").replace(/^\/+/, "");
  if (/_w(?:360|720|1080)\.webp$/i.test(path)) return null;
  const match = path.match(ORIGINAL_IMAGE_KEY);
  if (!match?.groups?.id) return null;
  const dir = match.groups.dir || "";
  const nextPath = `${dir}${match.groups.id}_w${pickVariantWidth(width)}.webp`;
  const next = new URL(parsed.toString());
  next.pathname = `/${nextPath}`;
  next.search = "";
  return next.toString();
};

const readEnv = (env, key) => String(env?.[key] || "").trim();

const stripSlash = (value) => String(value || "").trim().replace(/\/+$/, "");

const clampWidth = (width) => {
  const px = Math.round(Number(width) || 800);
  if (!Number.isFinite(px)) return 800;
  return Math.min(2400, Math.max(64, px));
};

const clampQuality = (value) => {
  const q = Math.round(Number(value) || 75);
  if (!Number.isFinite(q)) return 75;
  return Math.min(90, Math.max(40, q));
};

const providerOf = (env) => {
  const raw = readEnv(env, "VITE_IMAGE_RESIZE_PROVIDER").toLowerCase();
  if (raw) return raw;
  // If a CDN base is set, default to Cloudflare transforms.
  return readEnv(env, "VITE_IMAGE_CDN_BASE") ? "cloudflare" : "none";
};

const mediaOrigins = (env) => {
  const list = [];
  const primary = stripSlash(readEnv(env, "VITE_MEDIA_ORIGIN"));
  if (primary) list.push(primary.toLowerCase());
  const cdn = stripSlash(readEnv(env, "VITE_IMAGE_CDN_BASE"));
  if (cdn && !list.includes(cdn.toLowerCase())) list.push(cdn.toLowerCase());
  return list;
};

const isOurMediaUrl = (parsed, env) => {
  const origins = mediaOrigins(env);
  const origin = `${parsed.protocol}//${parsed.host}`.toLowerCase().replace(/\/+$/, "");
  if (origins.some((item) => item === origin)) return true;

  const path = decodeURIComponent(parsed.pathname || "").replace(/^\/+/, "");
  if (!FOINTER_KEY.test(path)) return false;

  // Heuristic: S3 virtual-hosted / amazonaws / known Fointer key paths.
  const host = String(parsed.hostname || "").toLowerCase();
  return (
    host.endsWith(".amazonaws.com") ||
    host.endsWith(".cloudfront.net") ||
    origins.length > 0
  );
};

const objectKeyFromUrl = (parsed) => {
  const path = decodeURIComponent(parsed.pathname || "").replace(/^\/+/, "");
  return FOINTER_KEY.test(path) ? path : path;
};

const cloudinaryRewrite = (raw, width) => {
  const cloudinary = raw.match(
    /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/i
  );
  if (!cloudinary) return null;
  const rest = cloudinary[2];
  if (/^(?:f_|q_|w_|c_|g_)/.test(rest)) return raw;
  return `${cloudinary[1]}f_auto,q_auto,w_${width},c_limit/${rest}`;
};

const unsplashRewrite = (raw, width) => {
  if (!raw.includes("images.unsplash.com")) return null;
  try {
    const next = new URL(raw);
    next.searchParams.set("w", String(width));
    next.searchParams.set("q", "60");
    next.searchParams.set("auto", "format");
    next.searchParams.set("fit", "crop");
    return next.toString();
  } catch {
    return raw;
  }
};

const cloudflareRewrite = ({ cdnBase, sourceUrl, key, width, quality }) => {
  const options = `width=${width},quality=${quality},format=auto,fit=scale-down`;
  // Prefer path-style when the object already lives on the CDN host.
  try {
    const source = new URL(sourceUrl);
    const cdn = new URL(cdnBase);
    if (source.host === cdn.host && key) {
      return `${cdnBase}/cdn-cgi/image/${options}/${key}`;
    }
  } catch {
    // fall through to absolute source
  }
  return `${cdnBase}/cdn-cgi/image/${options}/${sourceUrl}`;
};

const imgproxyRewrite = ({ cdnBase, sourceUrl, width, quality }) => {
  const encoded = encodeURIComponent(sourceUrl);
  return `${cdnBase}/insecure/rs:fit:${width}:0/q:${quality}/plain/${encoded}`;
};

const queryRewrite = ({ cdnBase, key, sourceUrl, width, quality }) => {
  const base = key ? `${cdnBase}/${key}` : sourceUrl;
  try {
    const next = new URL(base);
    next.searchParams.set("w", String(width));
    next.searchParams.set("q", String(quality));
    next.searchParams.set("format", "auto");
    return next.toString();
  } catch {
    return sourceUrl;
  }
};

const hostRewrite = ({ cdnBase, key, sourceUrl }) => {
  if (!key) return sourceUrl;
  return `${cdnBase}/${key}`;
};

/**
 * Pure helper — pass `env` in tests; production uses import.meta.env.
 */
export function buildDisplayImageUrl(url, width = 800, env = {}) {
  const raw = String(url || "").trim();
  if (!raw || !/^https?:\/\//i.test(raw)) return raw;
  if (VIDEO_HINT.test(raw)) return raw;

  const px = clampWidth(width);
  const quality = clampQuality(readEnv(env, "VITE_IMAGE_QUALITY") || 75);

  const cloudinary = cloudinaryRewrite(raw, px);
  if (cloudinary) return cloudinary;

  const unsplash = unsplashRewrite(raw, px);
  if (unsplash) return unsplash;

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return raw;
  }

  if (!isOurMediaUrl(parsed, env)) return raw;

  const provider = providerOf(env);
  const cdnBase = stripSlash(readEnv(env, "VITE_IMAGE_CDN_BASE"));

  // Live CDN resize wins when configured (works for old + new uploads).
  if (provider !== "none" && cdnBase) {
    const key = objectKeyFromUrl(parsed);
    const args = { cdnBase, sourceUrl: raw, key, width: px, quality };
    switch (provider) {
      case "cloudflare":
        return cloudflareRewrite(args);
      case "imgproxy":
        return imgproxyRewrite(args);
      case "query":
        return queryRewrite(args);
      case "host":
        return hostRewrite(args);
      default:
        break;
    }
  }

  // Only rewrite to on-disk 360/720/1080 WebP variants when explicitly opted in,
  // since direct S3 uploads only store the original object unless variants were generated.
  if (provider === "variants") {
    const variant = variantPathRewrite(parsed, px);
    return variant || raw;
  }

  return raw;
}

export function displayImageUrl(url, width = 800) {
  return buildDisplayImageUrl(url, width, import.meta.env);
}
