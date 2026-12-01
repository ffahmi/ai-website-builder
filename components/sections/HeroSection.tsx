
import type { CSSProperties } from "react";
import type { WPSection } from "@/lib/wordpress";

type HeroSectionProps = {
  section: WPSection;
  primaryColor: string;
  backgroundColor: string;
};

export default function HeroSection({
  section,
  primaryColor,
}: HeroSectionProps) {
  const config = section.sectionConfiguration;

  if (!config) return null;

  const eyebrow = config.heroEyebrow ?? "";
  const heading = config.heroHeading ?? "";
  const description = config.heroDescription ?? "";

  const image = config.heroImage?.node;
  const imageUrl = image?.sourceUrl;
  const imageAlt = image?.altText || heading || "Hero background";

  const primaryText = config.heroPrimaryButtonText ?? "";
  const primaryUrl = config.heroPrimaryButtonUrl ?? "";
  const secondaryText = config.heroSecondaryButtonText ?? "";
  const secondaryUrl = config.heroSecondaryButtonUrl ?? "";

  const alignment = config.heroAlignment?.[0] ?? "left";

  const contentAlignment =
    alignment === "center"
      ? "mx-auto items-center text-center"
      : alignment === "right"
        ? "ml-auto items-end text-right"
        : "mr-auto items-start text-left";

  const heroStyle = {
    "--hero-primary": primaryColor,
    clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 92%)",
  } as CSSProperties;

  return (
    <section
      data-section-type="hero"
      className="relative isolate min-h-[680px] overflow-hidden bg-slate-900 sm:min-h-[720px] lg:min-h-[780px]"
      style={heroStyle}
    >
      {/* Background image */}
      {imageUrl && (
        <div className="absolute inset-0 z-0">
          <img
            src={imageUrl}
            alt={imageAlt}
            className="h-full w-full object-cover object-center"
          />
        </div>
      )}

      {/* Dark overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-slate-950/70 via-slate-900/40 to-slate-900/15" />

      {/* Bottom overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

      {/* Hero content */}
      <div className="relative z-20 mx-auto flex min-h-[680px] max-w-7xl items-center px-6 pb-24 pt-20 sm:min-h-[720px] sm:px-10 lg:min-h-[780px] lg:px-12">
        <div className={`flex w-full max-w-3xl flex-col ${contentAlignment}`}>
          {eyebrow && (
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-white/90">
              {eyebrow}
            </p>
          )}

          {heading && (
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {heading}
            </h1>
          )}

          {description && (
            <p className="mt-5 max-w-2xl text-lg font-semibold leading-snug text-white/95 sm:text-xl lg:text-2xl">
              {description}
            </p>
          )}

          {(primaryText || secondaryText) && (
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {primaryText && primaryUrl && (
                <a
                  href={primaryUrl}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                >
                  {primaryText}
                  <span aria-hidden="true">→</span>
                </a>
              )}

              {secondaryText && secondaryUrl && (
                <a
                  href={secondaryUrl}
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white hover:text-slate-900"
                >
                  {secondaryText}
                  <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          )}

          {primaryText && primaryUrl && (
            <a
              href={primaryUrl}
              className="mt-8 inline-flex items-center gap-3 border-b border-white/80 pb-2 text-sm font-semibold text-white transition hover:gap-5"
            >
              Book a Discovery Consultation
              <span aria-hidden="true" className="text-xl">→</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
