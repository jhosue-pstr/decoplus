export const PHOTO_BUCKET = "catalogos";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type PhotoMimeType = (typeof PHOTO_MIME_TYPES)[number];

export const PHOTO_ACCEPT = PHOTO_MIME_TYPES.join(",");

export function isPhotoMimeType(value: string): value is PhotoMimeType {
  return (PHOTO_MIME_TYPES as readonly string[]).includes(value);
}
