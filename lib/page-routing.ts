export type PublicPage = "home" | "services";

const WORDPRESS_PAGE_SLUGS: Record<string, Record<PublicPage, string>> = {
  "website-a": {
    home: "website-a-home",
    services: "services-2",
  },
  "website-b": {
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

const PUBLIC_TENANT_ROUTES: Record<string, string> = {
  "website-a": "au",
  "website-b": "nz",
};

export function getPublicPathForWordPressPage(
  tenantSlug: string,
  pageSlug: string
): string | null {
  const publicTenantRoute = PUBLIC_TENANT_ROUTES[tenantSlug];
  const tenantPages = WORDPRESS_PAGE_SLUGS[tenantSlug];

  if (!publicTenantRoute || !tenantPages) return null;
  if (pageSlug === tenantPages.home) return `/${publicTenantRoute}`;
  if (pageSlug === tenantPages.services) return `/${publicTenantRoute}/services`;

  return null;
}
