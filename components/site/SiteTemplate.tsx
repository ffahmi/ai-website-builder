import type { ReactNode } from "react";
import type { Tenant } from "@/lib/tenant";
import type { SiteNavigationConfig, WebsiteNavigationItem } from "@/lib/types";
import SiteNavigation from "@/components/site/SiteNavigation";
import { FooterPresentation } from "@/components/sections/FooterSection";
import type { WebsiteFooterData } from "@/lib/types";

const GENERIC_FONT_FAMILIES = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "system-ui",
  "cursive",
  "fantasy",
]);

function getFontStack(configuredFont: string): string {
  const configuredFamilies = configuredFont
    .split(",")
    .map((family) => family.trim().replace(/^['"]|['"]$/g, ""))
    .filter((family) => /^[\p{L}\p{N}\s_-]+$/u.test(family))
    .map((family) =>
      GENERIC_FONT_FAMILIES.has(family.toLowerCase())
        ? family.toLowerCase()
        : `"${family}"`
    );

  return [...configuredFamilies, "var(--font-inter)", "Arial", "sans-serif"].join(", ");
}

type SiteTemplateProps = {
  tenant: Tenant;
  navigationItems: WebsiteNavigationItem[];
  navigationConfig?: SiteNavigationConfig | null;
  footerConfig?: WebsiteFooterData | null;
  children: ReactNode;
};

function SiteFrame({
  tenant,
  navigationItems,
  navigationConfig,
  footerConfig,
  children,
}: SiteTemplateProps) {
  return (
    <main
      data-layout={tenant.layout}
      className={`site-template site-template--${tenant.layout} min-h-screen`}
      style={{
        backgroundColor: tenant.design.backgroundColor,
        color: "#0f172a",
        fontFamily: getFontStack(tenant.design.fontFamily),
      }}
    >
      <SiteNavigation tenant={tenant} items={navigationItems} config={navigationConfig} />
      {children}
      {footerConfig && <FooterPresentation theme={tenant.design} content={{ type: "footer", ...footerConfig, brandName: footerConfig.brandName || tenant.name }} />}
    </main>
  );
}

export function ExpandedSiteTemplate(props: SiteTemplateProps) {
  return <SiteFrame {...props} />;
}

export function CompactSiteTemplate(props: SiteTemplateProps) {
  return <SiteFrame {...props} />;
}

export default function SiteTemplate(props: SiteTemplateProps) {
  return props.tenant.layout === "compact" ? (
    <CompactSiteTemplate {...props} />
  ) : (
    <ExpandedSiteTemplate {...props} />
  );
}
