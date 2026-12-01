
import type { WPSection } from "@/lib/wordpress";
import HeroSection from "./HeroSection";

type SectionRendererProps = {
  section: WPSection;
  primaryColor: string;
  backgroundColor: string;
};

export default function SectionRenderer({
  section,
  primaryColor,
  backgroundColor,
}: SectionRendererProps) {
  const sectionType =
    section.sectionConfiguration?.sectionType?.[0] ?? "default";

  switch (sectionType) {
    case "hero":
      return (
        <HeroSection
          section={section}
          primaryColor={primaryColor}
          backgroundColor={backgroundColor}
        />
      );

    default:
      return (
        <section
          data-section-type={sectionType}
          className="border-b py-8"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="rounded bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              {sectionType}
            </span>

            <span className="text-xs text-gray-400">
              Order: {section.sectionConfiguration?.sectionOrder ?? 0}
            </span>
          </div>

          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{
              __html: section.content ?? "",
            }}
          />
        </section>
      );
  }
}
