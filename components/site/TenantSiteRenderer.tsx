import { notFound } from "next/navigation";
import { getPage, getWebsiteFooter, getWebsiteNavigation, getWebsiteNavigationSection, getWebsiteSections } from "@/lib/wordpress";
import type { Tenant } from "@/lib/tenant";
import PageRenderer from "@/components/pages/PageRenderer";
import SiteTemplate from "@/components/site/SiteTemplate";
import { getWordPressPageSlug } from "@/lib/page-routing";

type TenantSiteRendererProps = {
  tenant: Tenant;
  pageSlug: string;
};

export default async function TenantSiteRenderer({
  tenant,
  pageSlug,
}: TenantSiteRendererProps) {
  const page = await getPage(tenant.databaseId, pageSlug);

  if (!page) {
    notFound();
  }

  const homeSlug = getWordPressPageSlug(tenant.id, "home");
  const [sections, navigation, footerConfig, homePage] = await Promise.all([
    getWebsiteSections(page.id),
    getWebsiteNavigation(tenant.id),
    getWebsiteFooter(tenant.databaseId),
    homeSlug === page.slug
      ? Promise.resolve(page)
      : homeSlug
        ? getPage(tenant.databaseId, homeSlug)
        : Promise.resolve(null),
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
      <PageRenderer page={page} sections={sections} theme={tenant.design} />
    </SiteTemplate>
  );
}
