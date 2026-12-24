import Image from "next/image";

import { photos } from "@/lib/photos";

type Props = {
  slug: string;
  alt: string;
  sizes: string;
  missing: string;
  preload?: boolean;
};

/** Fills its parent. A product without a photo yet gets an empty frame that says so. */
export function ProductPhoto({ slug, alt, sizes, missing, preload }: Props) {
  const photo = photos[slug];
  if (!photo) {
    return (
      <span className="absolute inset-0 flex items-center justify-center bg-paper-deep p-4">
        <span className="viewfinder relative px-4 py-2 text-center text-sm text-ink-soft">
          {missing}
        </span>
      </span>
    );
  }
  return (
    <Image
      src={photo}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      placeholder="blur"
      className="object-cover"
    />
  );
}
