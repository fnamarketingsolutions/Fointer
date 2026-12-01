import sharp from "sharp";
import {
  getObjectBytes,
  publicUrlForKey,
  uploadPublicObject,
} from "./s3.js";

/** Feed / card / lightbox widths we always keep on disk. */
export const IMAGE_VARIANT_WIDTHS = [360, 720, 1080];

const IMAGE_KEY =
  /^(?<dir>(?:.*\/)?)(?<id>[a-f0-9]{32})\.(?<ext>jpe?g|png|webp)$/i;

/**
 * fointer/posts/{id}.jpg → fointer/posts/{id}_w720.webp
 */
export const variantKeyFor = (originalKey, width) => {
  const match = String(originalKey || "").match(IMAGE_KEY);
  if (!match?.groups?.id) return null;
  const dir = match.groups.dir || "";
  return `${dir}${match.groups.id}_w${width}.webp`;
};

export const pickVariantWidth = (requestedWidth) => {
  const want = Math.max(64, Math.round(Number(requestedWidth) || 800));
  for (const size of IMAGE_VARIANT_WIDTHS) {
    if (size >= want) return size;
  }
  return IMAGE_VARIANT_WIDTHS[IMAGE_VARIANT_WIDTHS.length - 1];
};

/**
 * Build resized WebP siblings next to the original upload.
 * Failures are non-fatal — caller still has the original URL.
 */
export const generateImageVariants = async ({
  key,
  contentType,
} = {}) => {
  const type = String(contentType || "").toLowerCase();
  if (!type.startsWith("image/") || type === "image/gif") {
    return { variants: {}, urls: {} };
  }
  if (!IMAGE_KEY.test(String(key || ""))) {
    return { variants: {}, urls: {} };
  }

  let source;
  try {
    source = await getObjectBytes(key);
  } catch (error) {
    console.error("mediaVariants: read failed", error?.message || error);
    return { variants: {}, urls: {} };
  }

  const urls = {};
  for (const width of IMAGE_VARIANT_WIDTHS) {
    const variantKey = variantKeyFor(key, width);
    if (!variantKey) continue;
    try {
      const body = await sharp(source, { failOn: "none" })
        .rotate()
        .resize({
          width,
          withoutEnlargement: true,
          fit: "inside",
        })
        .webp({ quality: 75, effort: 4 })
        .toBuffer();

      await uploadPublicObject({
        key: variantKey,
        body,
        contentType: "image/webp",
      });
      urls[width] = publicUrlForKey(variantKey);
    } catch (error) {
      console.error(
        `mediaVariants: ${width}px failed`,
        error?.message || error
      );
    }
  }

  return { variants: urls, urls };
};
