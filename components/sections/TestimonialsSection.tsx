import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function TestimonialsSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "testimonials") return null;
  const variant = content.variant ?? "cards";
  const headingId = `testimonials-${section.id}-heading`;
  const columns = variant === "two_column" ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div>
        <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} alignment={variant === "featured" ? "center" : "left"} />
        {content.items.length > 0 && (
          <ul className={`mt-10 grid grid-cols-1 gap-5 ${columns}`}>
            {content.items.map((item, index) => {
              const featured = variant === "featured" && index === 0;
              const validRating = item.rating != null && Number.isFinite(item.rating) && item.rating >= 1 && item.rating <= 5;
              return (
                <li key={`${item.name ?? "testimonial"}-${index}`} className={`flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${featured ? "sm:col-span-2 sm:p-9 lg:col-span-3" : ""}`}>
                  {validRating && <p className="mb-4 text-sm font-semibold" style={{ color: theme.primaryColor }} aria-label={`Rating: ${item.rating} out of 5`}>{item.rating} / 5</p>}
                  <blockquote className="flex-1 text-lg leading-8 text-slate-800">“{item.quote}”</blockquote>
                  {(item.name || item.role || item.company || item.avatar) && (
                    <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                      {item.avatar && <SectionImage image={item.avatar} className="size-12 shrink-0 rounded-full bg-slate-100" sizes="48px" />}
                      <div>
                        {item.name && <p className="font-semibold text-slate-950">{item.name}</p>}
                        {(item.role || item.company) && <p className="mt-0.5 text-sm text-slate-600">{[item.role, item.company].filter(Boolean).join(" · ")}</p>}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </SectionContainer>
  );
}
