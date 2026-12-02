import { notFound } from "next/navigation";
import { getPage, getWebsiteNavigation, getWebsiteSections } from "@/lib/wordpress";
import type { Tenant } from "@/lib/tenant";
import PageRenderer from "@/components/pages/PageRenderer";
import SiteTemplate from "@/components/site/SiteTemplate";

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

  const [sections, navigation] = await Promise.all([
    getWebsiteSections(page.id),
    getWebsiteNavigation(tenant.id),
  ]);

  return (
    <SiteTemplate tenant={tenant} navigationItems={navigation?.items ?? []}>
      <PageRenderer page={page} sections={sections} theme={tenant.design} />
    </SiteTemplate>
  );
}
