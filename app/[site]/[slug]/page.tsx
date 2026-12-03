import { notFound } from "next/navigation";
import TenantSiteRenderer from "@/components/site/TenantSiteRenderer";
import { getTenantByRoute } from "@/lib/tenant";

export const instant = false;

type PageProps = {
  params: Promise<{
    site: string;
    slug: string;
  }>;
};

export default async function TenantPage({ params }: PageProps) {
  const { site, slug } = await params;
  const tenant = await getTenantByRoute(site);

  if (!tenant) notFound();

  return <TenantSiteRenderer tenant={tenant} pageSlug={slug} />;
}
