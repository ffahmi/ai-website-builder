
import { getWebsites } from "@/lib/wordpress";
import type { TenantTheme, WebsiteData } from "@/lib/types";

export type Tenant = {
  id: string;
  databaseId: number;
  name: string;
  domain: string;
  layout: "expanded" | "compact";
  design: TenantTheme;
};

function mapWebsiteToTenant(website: WebsiteData): Tenant | null {
  const config = website.websiteConfiguration;

  if (!config?.websiteDomain) {
    return null;
  }

  const layout = config.layout?.[0]?.toLowerCase();

  return {
    id: website.slug,
    databaseId: website.id,
    name: website.title,
    domain: config.websiteDomain.toLowerCase().trim(),
    layout: layout === "compact" ? "compact" : "expanded",
    design: {
      primaryColor: config.primaryColor || "#2563EB",
      backgroundColor: config.backgroundColor || "#FFFFFF",
      fontFamily: config.fontFamily || "Inter",
      layout: layout === "compact" ? "compact" : "expanded",
    },
  };
}

export async function getTenants(): Promise<Tenant[]> {
  const websites = await getWebsites();

  return websites
    .map(mapWebsiteToTenant)
    .filter((tenant): tenant is Tenant => tenant !== null);
}

export async function getTenantByDomain(
  host: string
): Promise<Tenant | null> {
  const hostname = host.split(":")[0].toLowerCase().trim();

  const tenants = await getTenants();

  const matchedTenant =
    tenants.find((tenant) => tenant.domain === hostname) ?? null;

  return matchedTenant;
}

export async function getTenantByRoute(
  route: string
): Promise<Tenant | null> {
  const routeMap: Record<string, string> = {
    nz: "website-b",
    au: "website-a",
  };

  const tenantSlug = routeMap[route.toLowerCase()];

  if (!tenantSlug) {
    return null;
  }

  const tenants = await getTenants();

  return tenants.find((tenant) => tenant.id === tenantSlug) ?? null;
}
