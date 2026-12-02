import Image from "next/image";
import type { SectionImage as SectionImageData } from "@/components/sections/section-types";

type SectionImageProps = {
  image: SectionImageData;
  className?: string;
  sizes?: string;
};

export default function SectionImage({
  image,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
}: SectionImageProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        unoptimized
        className="object-cover"
      />
    </div>
  );
}
