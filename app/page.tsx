
import { connection } from "next/server";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { getTenantByDomain } from "@/lib/tenant";
import { getWordPressPageSlug } from "@/lib/page-routing";
import TenantSiteRenderer from "@/components/site/TenantSiteRenderer";

export const instant = false;

export default async function Home() {
  await connection();

  const headersList = await headers();
  const host = headersList.get("host") ?? "";

  const tenant = await getTenantByDomain(host);

  if (!tenant) {
    notFound();
  }

  const pageSlug = getWordPressPageSlug(tenant.id, "home");

  if (!pageSlug) {
    notFound();
  }

  return <TenantSiteRenderer tenant={tenant} pageSlug={pageSlug} />;
}
