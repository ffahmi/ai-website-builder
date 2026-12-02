import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function CTASection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "cta") return null;
  const variant = content.variant ?? "centered";
  const headingId = `cta-${section.id}-heading`;
  const actions = content.primaryAction || content.secondaryAction;
  const hasDecorativeBackground = variant !== "split" && Boolean(content.backgroundImage);
  const inverseText = variant === "banner" || hasDecorativeBackground;

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div className={`relative overflow-hidden rounded-3xl ${inverseText ? "px-7 py-10 text-white sm:px-12 sm:py-14" : "bg-white p-7 sm:p-10"} ${variant === "banner" ? "bg-slate-950" : ""}`}>
        {variant !== "split" && content.backgroundImage && <>
          <SectionImage image={{ src: content.backgroundImage.src, alt: "" }} className="absolute inset-0 size-full" sizes="100vw" />
          <div aria-hidden="true" className="absolute inset-0 bg-slate-950/70" />
        </>}
        <div className={`relative z-10 grid items-center gap-8 ${variant === "split" && content.backgroundImage ? "md:grid-cols-2" : "grid-cols-1"}`}>
          <div className={variant === "centered" ? "mx-auto max-w-3xl text-center" : ""}>
            {content.eyebrow && <p className={`mb-3 text-xs font-bold uppercase tracking-[0.18em] ${inverseText ? "text-white/80" : ""}`} style={inverseText ? undefined : { color: theme.primaryColor }}>{content.eyebrow}</p>}
            {content.heading && <h2 id={headingId} className={`text-3xl font-bold tracking-tight sm:text-4xl ${inverseText ? "text-white" : "text-slate-950"}`}>{content.heading}</h2>}
            {content.description && <p className={`mt-4 max-w-2xl leading-7 ${inverseText ? "text-white/90" : "text-slate-600"}`}>{content.description}</p>}
            {actions && <div className={`mt-7 flex flex-wrap gap-3 ${variant === "centered" ? "justify-center" : ""}`}>
              {content.primaryAction && <SectionButton action={content.primaryAction} theme={theme} appearance={variant === "banner" ? "inverse" : "primary"} />}
              {content.secondaryAction && <SectionButton action={content.secondaryAction} theme={theme} appearance={variant === "banner" ? "on-primary" : "secondary"} />}
            </div>}
          </div>
          {variant === "split" && content.backgroundImage && <SectionImage image={content.backgroundImage} className="aspect-[16/10] rounded-2xl bg-slate-100" />}
        </div>
      </div>
    </SectionContainer>
  );
}
