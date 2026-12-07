import Image from "next/image";
import { publicPhotoUrl } from "@/app/lib/crud/photos";

export function PhotoThumb({
  path,
  alt,
}: {
  path: string | null | undefined;
  alt: string;
}) {
  const url = publicPhotoUrl(path);

  if (!url) {
    return (
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] text-slate-400">
        Sin foto
      </span>
    );
  }

  return (
    <Image
      src={url}
      alt={alt}
      width={40}
      height={40}
      className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
    />
  );
}
