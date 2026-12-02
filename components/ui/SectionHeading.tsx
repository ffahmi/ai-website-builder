import type { CSSProperties } from "react";
import type { TenantTheme } from "@/lib/types";

type SectionHeadingProps = {
  theme: TenantTheme;
  id: string;
  eyebrow?: string | null;
  heading?: string | null;
  description?: string | null;
  alignment?: "left" | "center";
  className?: string;
};

export default function SectionHeading({
  theme,
  id,
  eyebrow,
  heading,
  description,
  alignment = "left",
  className = "",
}: SectionHeadingProps) {
  if (!eyebrow && !heading && !description) return null;

  const centered = alignment === "center";
  const headingSize = theme.layout === "compact" ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl";
  const eyebrowStyle = { color: theme.primaryColor } as CSSProperties;

  return (
    <header className={`${centered ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em]" style={eyebrowStyle}>
          {eyebrow}
        </p>
      )}
      {heading && (
        <h2 id={id} className={`${headingSize} font-bold tracking-tight text-slate-950`}>
          {heading}
        </h2>
      )}
      {description && <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">{description}</p>}
    </header>
  );
}
