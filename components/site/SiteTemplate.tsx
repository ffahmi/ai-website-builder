import type { ReactNode } from "react";
import type { Tenant } from "@/lib/tenant";
import type { WebsiteNavigationItem } from "@/lib/types";
import SiteNavigation from "@/components/site/SiteNavigation";

type SiteTemplateProps = {
  tenant: Tenant;
  navigationItems: WebsiteNavigationItem[];
  children: ReactNode;
};

function SiteFrame({
  tenant,
  navigationItems,
  children,
}: SiteTemplateProps) {
  return (
    <main
      data-layout={tenant.layout}
      className={`site-template site-template--${tenant.layout} min-h-screen`}
      style={{
        backgroundColor: tenant.design.backgroundColor,
        color: "#0f172a",
        fontFamily: tenant.design.fontFamily,
      }}
    >
      <SiteNavigation tenant={tenant} items={navigationItems} />
      {children}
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
