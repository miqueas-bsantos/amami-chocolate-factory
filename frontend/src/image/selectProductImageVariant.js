export function selectProductImageVariant(imageVariants, surfaceKey, fallbackUrl = "") {
  if (!imageVariants) {
    return fallbackUrl;
  }

  if (Array.isArray(imageVariants)) {
    const directVariant = imageVariants.find((variant) => variant.surface_key === surfaceKey);
    if (directVariant?.public_url) {
      return directVariant.public_url;
    }

    return fallbackUrl;
  }

  const directSurface = imageVariants.surfaces?.[surfaceKey];
  if (directSurface?.public_url) {
    return directSurface.public_url;
  }

  if (imageVariants.original?.public_url) {
    return imageVariants.original.public_url;
  }

  return imageVariants.fallback_url || fallbackUrl;
}