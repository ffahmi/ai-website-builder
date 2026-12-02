import { notFound } from "next/navigation";

import { getTenantByRoute } from "@/lib/tenant";
import { getWordPressPageSlug } from "@/lib/page-routing";
import TenantSiteRenderer from "@/components/site/TenantSiteRenderer";

export const instant = false;

type PageProps = {
  params: Promise<{
    site: string;
  }>;
};

export default async function ServicesPage({ params }: PageProps) {
  const { site } = await params;
  const tenant = await getTenantByRoute(site);

  if (!tenant) {
    notFound();
  }

  const pageSlug = getWordPressPageSlug(tenant.id, "services");

  if (!pageSlug) {
    notFound();
  }

  return <TenantSiteRenderer tenant={tenant} pageSlug={pageSlug} />;
}
