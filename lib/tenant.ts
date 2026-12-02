
import { getWebsites, type WPWebsite } from "@/lib/wordpress";

export type Tenant = {
  id: string;
  databaseId: number;
  name: string;
  domain: string;
  layout: "expanded" | "compact";
  design: {
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
  };
};

function mapWebsiteToTenant(website: WPWebsite): Tenant | null {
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

  console.log("=== TENANT DEBUG ===");
  console.log("Incoming host:", host);
  console.log("Normalized hostname:", hostname);
  console.log("Available tenant domains:", tenants.map((tenant) => tenant.domain));

  const matchedTenant =
    tenants.find((tenant) => tenant.domain === hostname) ?? null;

  console.log("Matched tenant:", matchedTenant?.id ?? "NOT FOUND");
  console.log("====================");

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