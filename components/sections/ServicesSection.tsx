import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function ServicesSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "services") return null;
  const variant = content.variant ?? "cards";
  const headingId = `services-${section.id}-heading`;
  const listLayout = variant === "list";
  const columns = variant === "two_column" ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div>
        <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} />
        {content.items.length > 0 && (
          <ul className={`mt-10 ${listLayout ? "divide-y divide-slate-200 border-y border-slate-200" : `grid grid-cols-1 gap-5 ${columns}`}`}>
            {content.items.map((item, index) => {
              const featured = variant === "featured" && index === 0;
              return (
                <li key={`${item.title}-${index}`} className={listLayout ? "flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between" : `flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white ${featured ? "sm:col-span-2 lg:flex-row" : ""}`}>
                  {item.image && <SectionImage image={item.image} className={`aspect-[16/10] w-full bg-slate-100 ${featured ? "lg:w-1/2" : ""}`} />}
                  <div className={listLayout ? "flex-1" : "flex flex-1 flex-col p-6"}>
                    {item.icon && <p className="mb-3 text-sm font-semibold uppercase tracking-wide" style={{ color: theme.primaryColor }}>{item.icon}</p>}
                    <h3 className="text-xl font-semibold text-slate-950">{item.title}</h3>
                    {item.description && <p className="mt-2 leading-7 text-slate-600">{item.description}</p>}
                    {item.link && <div className="mt-5"><SectionButton action={item.link} theme={theme} appearance="secondary" /></div>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {content.action && <div className="mt-8"><SectionButton action={content.action} theme={theme} /></div>}
      </div>
    </SectionContainer>
  );
}
