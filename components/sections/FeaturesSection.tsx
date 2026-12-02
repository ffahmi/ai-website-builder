import SectionButton from "@/components/ui/SectionButton";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import SectionImage from "@/components/ui/SectionImage";
import type { SectionComponentProps } from "@/components/sections/section-types";

const gridClasses = {
  grid_three: "sm:grid-cols-2 lg:grid-cols-3",
  grid_two: "sm:grid-cols-2",
  icon_cards: "sm:grid-cols-2 lg:grid-cols-3",
  image_supported: "sm:grid-cols-2 lg:grid-cols-3",
};

export default function FeaturesSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "features") return null;
  const variant = content.variant ?? "grid_three";
  const headingId = `features-${section.id}-heading`;

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div>
        <SectionHeading
          id={headingId}
          theme={theme}
          eyebrow={content.eyebrow}
          heading={content.heading}
          description={content.description}
        />
        {content.items.length > 0 && (
          <ul className={`mt-10 grid grid-cols-1 gap-5 ${gridClasses[variant]}`}>
            {content.items.map((item, index) => (
              <li key={`${item.title}-${index}`} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                {variant === "image_supported" && item.image ? (
                  <SectionImage image={item.image} className="mb-5 aspect-[16/10] rounded-xl bg-slate-100" />
                ) : (
                  <span aria-hidden="true" className="mb-5 inline-flex size-11 items-center justify-center rounded-xl text-xl font-semibold text-white" style={{ backgroundColor: theme.primaryColor }}>
                    {item.icon ? item.icon.slice(0, 2) : "✦"}
                  </span>
                )}
                <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
                {item.description && <p className="mt-2 leading-7 text-slate-600">{item.description}</p>}
                {item.link && <div className="mt-5"><SectionButton action={item.link} theme={theme} appearance="secondary" /></div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionContainer>
  );
}
