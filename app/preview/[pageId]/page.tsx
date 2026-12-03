import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import SiteTemplate from "@/components/site/SiteTemplate";
import PageRenderer from "@/components/pages/PageRenderer";
import {
  getDraftPagePreview,
  getPage,
  getWebsiteFooter,
  getPreviewSections,
  getWebsiteNavigation,
  getWebsiteNavigationSection,
} from "@/lib/wordpress";
import { getTenants } from "@/lib/tenant";
import { getWordPressPageSlug } from "@/lib/page-routing";

export const instant = false;
export const metadata = {
  robots: { index: false, follow: false },
};

type PreviewPageProps = {
  params: Promise<{ pageId: string }>;
};

export default async function DraftPagePreview({ params }: PreviewPageProps) {
  const { isEnabled } = await draftMode();
  const { pageId: pageIdValue } = await params;
  if (!isEnabled || !/^\d+$/.test(pageIdValue)) notFound();

  const page = await getDraftPagePreview(Number(pageIdValue));
  if (!page) notFound();

  const tenants = await getTenants();
  const tenant = tenants.find((candidate) => candidate.databaseId === page.websiteOwnerId);
  if (!tenant) notFound();

  const homeSlug = getWordPressPageSlug(tenant.id, "home");
  const homePage = homeSlug ? await getPage(tenant.databaseId, homeSlug) : null;
  const [sections, navigation, footerConfig] = await Promise.all([
    getPreviewSections(page.id),
    getWebsiteNavigation(tenant.id),
    getWebsiteFooter(tenant.databaseId),
  ]);
  const navigationConfig = homePage
    ? await getWebsiteNavigationSection(homePage.id)
    : null;

  return (
    <SiteTemplate
      tenant={tenant}
      navigationItems={navigation?.items ?? []}
      navigationConfig={navigationConfig}
      footerConfig={footerConfig}
    >
      <div
        className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-sm font-medium text-amber-950"
        role="status"
      >
        Draft preview — this page is not published.
      </div>
      <PageRenderer
        page={{ ...page, date: "", link: "" }}
        sections={sections}
        theme={tenant.design}
        renderPageContent
      />
    </SiteTemplate>
  );
}
