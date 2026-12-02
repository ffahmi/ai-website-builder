import type { CSSProperties } from "react";
import SectionButton from "@/components/ui/SectionButton";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function HeroSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "hero") return null;

  const variant = content.variant ?? "split";
  const alignment = content.alignment ?? "left";
  const isCentered = variant === "centered";
  const contentAlignment =
    alignment === "center"
      ? "items-center text-center"
      : alignment === "right"
        ? "items-end text-right"
        : "items-start text-left";
  const width = theme.layout === "compact" ? "max-w-5xl" : "max-w-7xl";
  const sectionSpacing = theme.layout === "compact"
    ? "px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    : "px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24";
  const gridGap = theme.layout === "compact" ? "gap-8 lg:gap-12" : "gap-10 lg:gap-16";
  const columns =
    variant === "image_right"
      ? "md:grid-cols-[1.2fr_0.8fr]"
      : variant === "image_left"
        ? "md:grid-cols-[0.8fr_1.2fr]"
        : "md:grid-cols-2";
  const heroStyle = {
    backgroundColor: theme.backgroundColor,
    "--hero-primary": theme.primaryColor,
  } as CSSProperties;
  const imageOrder = variant === "image_left" ? "order-1" : "order-2";
  const textOrder = variant === "image_left" ? "order-2" : "order-1";

  return (
    <section
      data-section-type="hero"
      data-section-variant={variant}
      aria-labelledby={content.heading ? `hero-${section.id}-heading` : undefined}
      className={`relative isolate overflow-hidden ${sectionSpacing}`}
      style={heroStyle}
    >
      <div
        className={`mx-auto grid w-full ${width} items-center ${gridGap} ${isCentered || !content.image ? "grid-cols-1" : columns}`}
      >
        <div className={`flex flex-col ${contentAlignment} ${textOrder} ${isCentered ? "mx-auto max-w-3xl" : ""}`}>
          {content.eyebrow && (
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: theme.primaryColor }}>
              {content.eyebrow}
            </p>
          )}
          {content.heading && (
            <h1 id={`hero-${section.id}-heading`} className={`font-bold leading-tight tracking-tight text-slate-950 ${theme.layout === "compact" ? "text-3xl sm:text-4xl lg:text-5xl" : "text-4xl sm:text-5xl lg:text-6xl"}`}>
              {content.heading}
            </h1>
          )}
          {content.description && (
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
              {content.description}
            </p>
          )}
          {(content.primaryAction || content.secondaryAction) && (
            <div className={`mt-7 flex flex-wrap gap-3 ${alignment === "center" ? "justify-center" : alignment === "right" ? "justify-end" : "justify-start"}`}>
              {content.primaryAction && <SectionButton action={content.primaryAction} theme={theme} />}
              {content.secondaryAction && <SectionButton action={content.secondaryAction} theme={theme} appearance="secondary" />}
            </div>
          )}
        </div>

        {content.image && (
          <SectionImage
            image={content.image}
            sizes="(max-width: 768px) 100vw, 50vw"
            className={`aspect-[4/3] w-full rounded-3xl bg-slate-100 shadow-xl ${imageOrder} ${isCentered ? "mx-auto max-w-4xl" : ""}`}
          />
        )}
      </div>
    </section>
  );
}
