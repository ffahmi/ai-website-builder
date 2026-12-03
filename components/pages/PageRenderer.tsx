import type { PageData, SectionData, TenantTheme } from "@/lib/types";
import SectionRenderer from "@/components/sections/SectionRenderer";

type PageRendererProps = {
  page: PageData;
  sections: SectionData[];
  theme: TenantTheme;
};

export default function PageRenderer({
  page,
  sections,
  theme,
}: PageRendererProps) {
  const template = page.pageTemplate ?? "standard";
  const templateClass = template === "standard" ? "" : `page-template-${template}`;
  const orderedSections = [...sections].sort(
    (a, b) =>
      (a.sectionConfiguration?.sectionOrder ?? 0) -
      (b.sectionConfiguration?.sectionOrder ?? 0)
  );

  return (
    <article
      data-page-slug={page.slug}
      data-page-template={template}
      className={templateClass}
    >
      {orderedSections.length > 0 ? (
        orderedSections.map((section) => (
          <SectionRenderer key={section.id} section={section} theme={theme} />
        ))
      ) : (
        <div className={`mx-auto w-full py-16 ${theme.layout === "compact" ? "max-w-[1280px] px-4 sm:px-6" : "max-w-none px-4 sm:px-6 lg:px-12"}`}>
          <h2 className="text-2xl font-semibold">{page.title}</h2>
          <p className="mt-2 text-sm text-gray-400">
            No sections found for this page.
          </p>
        </div>
      )}
    </article>
  );
}
