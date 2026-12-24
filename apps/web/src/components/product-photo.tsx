import Image from "next/image";

import { shots } from "@/lib/photos";

type Props = {
  slug: string;
  alt: string;
  sizes: string;
  missing: string;
  preload?: boolean;
};

/** Fills its parent. A product without a photo yet gets an empty frame that says so. */
export function ProductPhoto({ slug, alt, sizes, missing, preload }: Props) {
  const shot = shots[slug];
  if (!shot) {
    return (
      <span className="absolute inset-0 grid place-items-center p-4">
        <span className="corners px-4 py-2 text-center text-sm">{missing}</span>
      </span>
    );
  }
  return (
    <Image
      src={shot.photo}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      placeholder="blur"
      className="object-cover"
    />
  );
}
