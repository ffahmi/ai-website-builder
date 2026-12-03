import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Tenant } from "@/lib/tenant";
import type { SiteNavigationConfig, WebsiteNavigationItem } from "@/lib/types";
import { getPublicPathForWordPressPage, getWordPressPageSlug } from "@/lib/page-routing";

type SiteNavigationProps = {
  tenant: Tenant;
  items: WebsiteNavigationItem[];
  config?: SiteNavigationConfig | null;
};

function navigationHref(item: WebsiteNavigationItem, tenant: Tenant): string | null {
  if (item.connectedPage) {
    if (item.connectedPage.websiteId !== tenant.databaseId) return null;
    return getPublicPathForWordPressPage(tenant.id, item.connectedPage.slug);
  }

  return item.url || null;
}

function MenuLink({
  item,
  tenant,
  children,
  className,
}: {
  item: WebsiteNavigationItem;
  tenant: Tenant;
  children?: ReactNode;
  className?: string;
}) {
  const href = navigationHref(item, tenant);
  if (!href) return <span className={className}>{item.label}</span>;

  return (
    <a
      href={href}
      target={item.target || undefined}
      rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
      className={className}
    >
      {item.label}
      {children}
    </a>
  );
}

function SubmenuItems({ items, tenant }: { items: WebsiteNavigationItem[]; tenant: Tenant }) {
  return (
    <ul className="min-w-52 space-y-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
      {items.map((item) => (
        <li key={item.id}>
          <MenuLink
            item={item}
            tenant={tenant}
            className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
          {item.children.length > 0 && (
            <ul className="ml-3 border-l border-slate-200 pl-2">
              {item.children.map((child) => (
                <li key={child.id}>
                  <MenuLink
                    item={child}
                    tenant={tenant}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
                  />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

function NavigationItems({ items, tenant }: { items: WebsiteNavigationItem[]; tenant: Tenant }) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-1">
          <MenuLink
            item={item}
            tenant={tenant}
            className="min-h-10 inline-flex items-center py-2 text-sm font-semibold text-slate-900 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
          {item.children.length > 0 && (
            <details className="group relative">
              <summary
                aria-label={`Show ${item.label} submenu`}
                className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
              >
                <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <div className="absolute right-0 top-full z-20 pt-2">
                <SubmenuItems items={item.children} tenant={tenant} />
              </div>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

function MobileNavigationItems({ items, tenant }: { items: WebsiteNavigationItem[]; tenant: Tenant }) {
  return (
    <ul className="space-y-1 border-t border-slate-200 py-2">
      {items.map((item) => (
        <li key={item.id} className="rounded-lg px-2">
          <div className="flex items-center justify-between gap-2">
            <MenuLink item={item} tenant={tenant} className="min-h-11 flex-1 py-2 text-sm font-semibold text-slate-900" />
            {item.children.length > 0 && (
              <details className="group">
                <summary
                  aria-label={`Show ${item.label} submenu`}
                  className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
                >
                  <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
                </summary>
                <SubmenuItems items={item.children} tenant={tenant} />
              </details>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ActionLink({
  item,
  action,
  tenant,
}: {
  item: WebsiteNavigationItem | undefined;
  action?: SiteNavigationConfig["primaryAction"];
  tenant: Tenant;
}) {
  if (!item && !action) return <span aria-hidden="true" />;
  const href = action?.href || (item ? navigationHref(item, tenant) : null);
  if (!href) return <span aria-hidden="true" />;
  const label = action?.label || item?.label;
  if (!label) return <span aria-hidden="true" />;

  return (
    <a
      href={href}
      target={item?.target || undefined}
      rel={item?.target === "_blank" ? "noopener noreferrer" : undefined}
      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border-2 px-3 py-1.5 text-sm font-semibold leading-5 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ color: tenant.design.primaryColor, borderColor: tenant.design.primaryColor }}
    >
      <span>{label}</span>
      <span aria-hidden="true" className="text-lg leading-none">›</span>
    </a>
  );
}

export default function SiteNavigation({ tenant, items, config }: SiteNavigationProps) {
  const homeSlug = getWordPressPageSlug(tenant.id, "home");
  const homeHref = homeSlug ? getPublicPathForWordPressPage(tenant.id, homeSlug) : null;
  const leftAction = items.find((item) => item.cssClasses.includes("nav-cta-left"));
  const rightAction = items.find((item) => item.cssClasses.includes("nav-cta-right"));
  const configuredItems = config?.items.length ? config.items : items;
  const primaryItems = configuredItems.filter(
    (item) =>
      !item.cssClasses.includes("nav-cta-left") &&
      !item.cssClasses.includes("nav-cta-right")
  );
  const brandStyle = { color: tenant.design.primaryColor } as CSSProperties;
  const width = tenant.layout === "compact" ? "max-w-[1280px]" : "max-w-none";
  const headerHeight = tenant.layout === "compact" ? "min-h-14" : "min-h-[62px]";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className={`mx-auto w-full ${width} px-4 sm:px-6 ${tenant.layout === "expanded" ? "lg:px-12" : ""}`}>
        <div className={`grid ${headerHeight} grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4`}>
          <div className="justify-self-start">
            <div className="hidden md:block"><ActionLink item={leftAction} action={config?.primaryAction} tenant={tenant} /></div>
          </div>
          <div className="flex min-w-0 justify-self-center items-center justify-center text-center" style={brandStyle}>
            <a href={homeHref || "#"} aria-label={`${tenant.name} home`} className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4">
              {config?.logo ? (
                <Image
                  src={config.logo.src}
                  alt={config.logo.alt || tenant.name}
                  width={280}
                  height={56}
                  unoptimized
                  className="h-9 max-w-[min(42vw,280px)] object-contain sm:h-11"
                />
              ) : (
                <span className="truncate text-xl font-bold tracking-tight sm:text-2xl">{tenant.name}</span>
              )}
            </a>
          </div>
          <div className="justify-self-end">
            <div className="hidden md:block"><ActionLink item={rightAction} action={config?.secondaryAction} tenant={tenant} /></div>
          </div>
        </div>

        {primaryItems.length > 0 && (
          <>
            <nav aria-label="Primary navigation" className={`hidden items-center justify-center border-t border-slate-100 md:flex ${tenant.layout === "compact" ? "min-h-10" : "min-h-12"}`}>
              <NavigationItems items={primaryItems} tenant={tenant} />
            </nav>
            <details className="group border-t border-slate-100 md:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                <span>Menu</span>
                <span aria-hidden="true" className="text-lg transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <nav aria-label="Mobile navigation" className="pb-3">
                {(leftAction || rightAction || config?.primaryAction || config?.secondaryAction) && (
                  <div className="flex flex-wrap gap-2 pb-3">
                    <ActionLink item={leftAction} action={config?.primaryAction} tenant={tenant} />
                    <ActionLink item={rightAction} action={config?.secondaryAction} tenant={tenant} />
                  </div>
                )}
                <MobileNavigationItems items={primaryItems} tenant={tenant} />
              </nav>
            </details>
          </>
        )}
      </div>
    </header>
  );
}
