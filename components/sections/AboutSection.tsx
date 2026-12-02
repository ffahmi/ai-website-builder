import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function AboutSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "about") return null;
  const variant = content.variant ?? "split";
  const imageFirst = variant === "image_left";
  const centered = variant === "centered";
  const headingId = `about-${section.id}-heading`;
  const images = [content.image, content.secondaryImage].filter((image) => image != null);

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div className={`grid items-center gap-10 lg:gap-16 ${centered || images.length === 0 ? "grid-cols-1" : "md:grid-cols-2"}`}>
        {!centered && imageFirst && images.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {images.map((image, index) => <SectionImage key={`${image.src}-${index}`} image={image} className={`aspect-[4/3] rounded-3xl bg-slate-100 ${index > 0 ? "sm:mt-10" : ""}`} />)}
          </div>
        )}
        <div className={`${centered ? "mx-auto max-w-3xl text-center" : ""} ${!centered && !imageFirst && images.length > 0 ? "order-1" : ""}`}>
          <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} alignment={centered ? "center" : "left"} />
          {content.body && <div className="mt-5 whitespace-pre-line text-base leading-8 text-slate-700">{content.body}</div>}
          {content.highlights && content.highlights.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {content.highlights.map((highlight, index) => (
                <div key={`${highlight.label}-${index}`} className="rounded-xl bg-white p-4 shadow-sm">
                  <dt className="text-sm text-slate-600">{highlight.label}</dt>
                  <dd className="mt-1 text-2xl font-bold" style={{ color: theme.primaryColor }}>{highlight.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {content.action && <div className="mt-7"><SectionButton action={content.action} theme={theme} /></div>}
        </div>
        {!centered && !imageFirst && images.length > 0 && (
          <div className="order-2 grid gap-4 sm:grid-cols-2">
            {images.map((image, index) => <SectionImage key={`${image.src}-${index}`} image={image} className={`aspect-[4/3] rounded-3xl bg-slate-100 ${index > 0 ? "sm:mt-10" : ""}`} />)}
          </div>
        )}
        {centered && images.map((image, index) => <SectionImage key={`${image.src}-${index}`} image={image} className="mx-auto aspect-[16/9] w-full max-w-4xl rounded-3xl bg-slate-100" />)}
      </div>
    </SectionContainer>
  );
}
