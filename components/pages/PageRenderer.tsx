import type { PageData, SectionData, TenantTheme } from "@/lib/types";
import SectionRenderer from "@/components/sections/SectionRenderer";

type PageRendererProps = {
  page: PageData;
  sections: SectionData[];
  theme: TenantTheme;
  renderPageContent?: boolean;
};

export default function PageRenderer({
  page,
  sections,
  theme,
  renderPageContent = false,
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
      {renderPageContent && page.content.trim() ? (
        <div
          className={`wordpress-page-content mx-auto w-full py-10 [&_h1]:mb-5 [&_h1]:text-4xl [&_h1]:font-semibold [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:font-semibold [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-2xl [&_h3]:font-semibold [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 ${theme.layout === "compact" ? "max-w-[1280px] px-4 sm:px-6" : "max-w-none px-4 sm:px-6 lg:px-12"}`}
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      ) : null}
      {orderedSections.length > 0 ? (
        orderedSections.map((section) => (
          <SectionRenderer key={section.id} section={section} theme={theme} />
        ))
      ) : renderPageContent && page.content.trim() ? null : (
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
