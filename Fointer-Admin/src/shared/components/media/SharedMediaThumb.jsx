import { displayImageUrl } from "../../utils/imageUrl";

/**
 * Shared admin image thumb — resized URL + original fallback.
 */
export default function SharedMediaThumb({
  src,
  alt = "",
  width = 320,
  className = "h-full w-full object-cover",
  loading = "lazy",
}) {
  const raw = String(src || "").trim();
  if (!raw) return null;

  const optimized = displayImageUrl(raw, width);

  return (
    <img
      src={optimized}
      data-fallback={raw}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      onError={(event) => {
        const node = event.currentTarget;
        const fallback = node.dataset.fallback;
        if (fallback && node.src !== fallback) {
          node.src = fallback;
          delete node.dataset.fallback;
        }
      }}
    />
  );
}
