import { Link, useNavigate } from "react-router-dom";
import { LuBookmark as Bookmark, LuMapPin as MapPin } from "react-icons/lu";
import { categoryLabel, formatListingPrice, formatLocation } from "../constants";
import {
  freeListingSegment,
  listingSegment,
} from "../../../shared/services/entityLinks";
import { displayImageUrl } from "../../../shared/utils/imageUrl";

export default function ListingCard({ listing, onSave, freeListing = false }) {
  const navigate = useNavigate();
  const cover = listing.media?.[0];
  const location = formatLocation(listing);

  const handleClick = () => {
    const segment =
      (freeListing
        ? freeListingSegment(listing)
        : listingSegment(listing)) ||
      listing.shortCode ||
      listing.id;
    navigate(`${freeListing ? "/free-listings" : "/marketplace"}/${segment}`);
  };

  return (
    <div className="group relative rounded-xl border border-fo-border bg-fo-surface overflow-hidden hover:border-fo-accent/40 transition-colors w-full">
      <button
        type="button"
        onClick={handleClick}
        className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40"
      >
        <div className="relative w-full pt-[56.25%] bg-fo-surface-2 overflow-hidden">
          {cover ? (
            cover.type === "video" ? (
              <video
                src={cover.url}
                data-media-url={cover.url}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
              />
            ) : (
              <img
                src={displayImageUrl(cover.url, 640)}
                data-media-url={cover.url}
                alt=""
                width={640}
                height={360}
                decoding="async"
                loading="lazy"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied === "1") return;
                  if (cover.url && img.src !== cover.url) {
                    img.dataset.fallbackApplied = "1";
                    img.src = cover.url;
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
              />
            )
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-fo-subtle text-xs">
              No image
            </div>
          )}
          {listing.isSponsored ? (
            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-fo-accent text-black text-[10px] font-bold uppercase tracking-wide shadow-sm">
              Sponsored
            </span>
          ) : null}
          {listing.status === "sold" ? (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-semibold uppercase tracking-wide">
              Sold
            </span>
          ) : null}
          {listing.status === "hidden" ? (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-900/80 text-amber-100 text-[10px] font-semibold uppercase tracking-wide">
              Hidden
            </span>
          ) : null}
          {listing.status === "removed" ? (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-red-900/80 text-red-100 text-[10px] font-semibold uppercase tracking-wide">
              Removed
            </span>
          ) : null}
        </div>
        <div className="p-3 space-y-1">
          <p className="text-sm font-semibold text-fo-text">
            {freeListing ? "Free" : formatListingPrice(listing)}
          </p>
          <p className="text-[13px] text-fo-text line-clamp-2 leading-snug">
            {listing.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-fo-muted">
            {location ? (
              <span className="inline-flex items-center gap-1 min-w-0">
                <MapPin size={11} className="shrink-0" />
                <span className="truncate">{location}</span>
              </span>
            ) : null}
            {listing.category ? (
              <span className="text-fo-subtle">
                {categoryLabel(listing.category)}
              </span>
            ) : null}
          </div>
        </div>
      </button>
      {listing.store?.slug ? (
        <div className="px-3 pb-3 -mt-1">
          <Link
            to={`/store/${listing.store.slug}`}
            className="text-[11px] font-medium text-fo-accent hover:underline"
          >
            {listing.store.name || "View store"}
          </Link>
        </div>
      ) : null}

      {onSave ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSave(listing);
          }}
          className={`absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full border backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fo-accent/40 ${
            listing.savedByMe
              ? "bg-fo-accent text-black border-fo-accent"
              : "bg-fo-surface/90 text-fo-muted border-fo-border hover:text-fo-accent hover:border-fo-accent/40"
          }`}
          title={listing.savedByMe ? "Remove bookmark" : "Save listing"}
          aria-label={listing.savedByMe ? "Remove bookmark" : "Save listing"}
        >
          <Bookmark
            size={14}
            className={listing.savedByMe ? "fill-current" : ""}
          />
        </button>
      ) : null}
    </div>
  );
}
