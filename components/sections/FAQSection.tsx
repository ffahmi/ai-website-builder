import Accordion from "@/components/ui/Accordion";
import SectionContainer from "@/components/ui/SectionContainer";
import SectionHeading from "@/components/ui/SectionHeading";
import type { SectionComponentProps } from "@/components/sections/section-types";

export default function FAQSection({ section, theme, content }: SectionComponentProps) {
  if (content.type !== "faq") return null;
  const headingId = `faq-${section.id}-heading`;

  return (
    <SectionContainer theme={theme} labelledBy={content.heading ? headingId : undefined}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <SectionHeading id={headingId} theme={theme} eyebrow={content.eyebrow} heading={content.heading} description={content.description} />
        {content.items.length > 0 && <Accordion idPrefix={`faq-${section.id}`} items={content.items} />}
      </div>
    </SectionContainer>
  );
}
