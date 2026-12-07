import { randomUUID } from "node:crypto";
import {
  MAX_PHOTO_BYTES,
  PHOTO_BUCKET,
  isPhotoMimeType,
} from "@/app/lib/photos";
import { getSupabaseEnv } from "@/app/lib/supabase/config";

export const PHOTO_MIGRATION = "0005_fotos_catalogos.sql";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type StorageError = { message: string };

type StorageBucket = {
  upload: (
    path: string,
    body: ArrayBuffer,
    options: { contentType: string; upsert?: boolean },
  ) => Promise<{ error: StorageError | null }>;
  remove: (paths: string[]) => Promise<{ error: StorageError | null }>;
};

type StorageClient = {
  storage: {
    from: (bucket: string) => StorageBucket;
  };
};

export function readPhoto(formData: FormData): File | null {
  const value = formData.get("foto");
  return value instanceof File && value.size > 0 ? value : null;
}

export function validatePhoto(file: File): string | null {
  if (!isPhotoMimeType(file.type)) {
    return "La foto debe ser JPG, PNG o WebP.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "La foto no puede superar los 5 MB.";
  }
  return null;
}

export function publicPhotoUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }

  const { url } = getSupabaseEnv();
  return `${url.replace(/\/$/, "")}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

export async function uploadPhoto(
  supabase: unknown,
  prefix: string,
  file: File,
): Promise<{ path: string } | { error: string }> {
  const extension = EXTENSIONS[file.type];

  if (!extension) {
    return { error: "La foto debe ser JPG, PNG o WebP." };
  }

  const path = `${prefix}/${randomUUID()}.${extension}`;

  try {
    const bucket = (supabase as StorageClient).storage.from(PHOTO_BUCKET);
    const { error } = await bucket.upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      return { error: photoErrorMessage(error) };
    }
  } catch (error) {
    return {
      error: `No se pudo subir la foto: ${
        error instanceof Error ? error.message : "error desconocido"
      }`,
    };
  }

  return { path };
}

export async function deletePhoto(
  supabase: unknown,
  path: string,
): Promise<void> {
  try {
    const bucket = (supabase as StorageClient).storage.from(PHOTO_BUCKET);
    await bucket.remove([path]);
  } catch {
    // La fila ya se guardó o eliminó. No bloqueamos la operación por un
    // archivo huérfano en Storage.
  }
}

function photoErrorMessage(error: StorageError): string {
  const message = error.message.toLowerCase();

  if (message.includes("bucket not found")) {
    return `Falta el bucket de fotos. Ejecuta supabase/migrations/${PHOTO_MIGRATION} en el SQL Editor de Supabase.`;
  }

  if (
    message.includes("row-level security") ||
    message.includes("not authorized") ||
    message.includes("permission denied")
  ) {
    return `No tienes permiso para subir fotos. Ejecuta supabase/migrations/${PHOTO_MIGRATION} en el SQL Editor de Supabase.`;
  }

  if (message.includes("mime type")) {
    return "La foto debe ser JPG, PNG o WebP.";
  }

  if (message.includes("too large") || message.includes("maximum")) {
    return "La foto no puede superar los 5 MB.";
  }

  return `No se pudo subir la foto: ${error.message}`;
}
