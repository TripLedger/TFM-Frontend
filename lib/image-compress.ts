/**
 * Shrink a user-picked photo before we keep it.
 *
 * Phone photos are 3–8 MB / 12+ MP. Stored raw (as data URLs) they bloat
 * localStorage, take ages to decode, and paint slowly everywhere they're
 * shown. Covers and avatars never need more than a phone screen's width.
 */
export interface CompressOptions {
  /** Longest edge in pixels. */
  maxEdge: number;
  /** 0–1 encoder quality. */
  quality?: number;
}

export async function compressImageToDataUrl(
  file: Blob,
  { maxEdge, quality = 0.82 }: CompressOptions
): Promise<string> {
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  if ("close" in bitmap) bitmap.close();

  // WebP where supported (≈30% smaller than JPEG); Safari < 14 falls back.
  const webp = canvas.toDataURL("image/webp", quality);
  return webp.startsWith("data:image/webp")
    ? webp
    : canvas.toDataURL("image/jpeg", quality);
}

async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      // Respect EXIF rotation so portrait photos aren't sideways.
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to <img> decode
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Compress, but fall back to the original file if anything goes wrong. */
export async function compressOrRead(
  file: Blob,
  options: CompressOptions
): Promise<string> {
  try {
    return await compressImageToDataUrl(file, options);
  } catch {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error ?? new Error("read failed"));
      reader.readAsDataURL(file);
    });
  }
}
