export type PublicPage = "home" | "services";

const WORDPRESS_PAGE_SLUGS: Record<string, Record<PublicPage, string>> = {
  au: {
    home: "website-a-home",
    services: "services-2",
  },
  nz: {
    home: "website-b-home",
    services: "services",
  },
};

export function getWordPressPageSlug(
  tenantSlug: string,
  publicPage: PublicPage
): string | null {
  return WORDPRESS_PAGE_SLUGS[tenantSlug]?.[publicPage] ?? null;
}

export function getPublicPathForWordPressPage(
  tenantSlug: string,
  pageSlug: string
): string | null {
  const tenantPages = WORDPRESS_PAGE_SLUGS[tenantSlug];
  const publicTenantRoute = tenantSlug;

  if (!tenantPages || (publicTenantRoute !== "au" && publicTenantRoute !== "nz")) return null;
  if (pageSlug === tenantPages.home) return `/${publicTenantRoute}`;
  if (pageSlug === tenantPages.services) return `/${publicTenantRoute}/services`;

  return `/${publicTenantRoute}/${pageSlug}`;
}
