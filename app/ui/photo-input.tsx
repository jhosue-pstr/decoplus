"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import {
  MAX_PHOTO_BYTES,
  PHOTO_ACCEPT,
  isPhotoMimeType,
} from "@/app/lib/photos";
import { helpClass, labelClass } from "./form-styles";

export function PhotoInput({
  currentUrl,
}: {
  currentUrl?: string | null;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [removeCurrent, setRemoveCurrent] = useState(false);

  useEffect(() => {
    if (!preview) {
      return;
    }

    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    const form = inputRef.current?.form;

    if (!form) {
      return;
    }

    function handleReset() {
      setPreview(null);
      setError(null);
      setRemoveCurrent(false);
    }

    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  const showCurrent = Boolean(currentUrl) && !preview && !removeCurrent;

  function clearPreview() {
    setPreview(null);
    setError(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setError(null);
    setRemoveCurrent(false);

    if (!file) {
      setPreview(null);
      return;
    }

    if (!isPhotoMimeType(file.type)) {
      setError("La foto debe ser JPG, PNG o WebP.");
      clearPreview();
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setError("La foto no puede superar los 5 MB.");
      clearPreview();
      return;
    }

    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="mt-4 rounded-xl border border-slate-200 p-3.5">
      <label htmlFor={inputId} className={labelClass}>
        Foto
      </label>

      <div className="flex items-start gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-[10px] text-slate-400">
          {preview ? (
            <Image
              src={preview}
              alt="Vista previa de la foto"
              width={80}
              height={80}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : showCurrent && currentUrl ? (
            <Image
              src={currentUrl}
              alt="Foto actual"
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          ) : (
            "Sin foto"
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id={inputId}
            name="foto"
            type="file"
            accept={PHOTO_ACCEPT}
            onChange={handleChange}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-emerald-700 hover:file:bg-emerald-100"
          />
          <p className={helpClass}>JPG, PNG o WebP. Máximo 5 MB.</p>

          {currentUrl && !preview ? (
            <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                name="quitar_foto"
                value="on"
                checked={removeCurrent}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setRemoveCurrent(checked);

                  if (checked) {
                    clearPreview();
                  }
                }}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/25"
              />
              Quitar foto actual
            </label>
          ) : null}

          {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
