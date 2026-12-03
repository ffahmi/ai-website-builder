export type TenantTheme = {
  primaryColor: string;
  backgroundColor: string;
  fontFamily: string;
  layout: "expanded" | "compact";
};

export type PageData = {
  id: number;
  date: string;
  slug: string;
  status: string;
  link: string;
  title: string;
  content: string;
  pageTemplate: PageTemplateId | null;
};

export type PageTemplateId = "lumen_home" | "services_landing" | "company_profile";

export type SectionData = {
  id: number;
  title: string;
  slug: string;
  status: string;
  content: string;
  sectionConfiguration: {
    sectionOrder: number | null;
    sectionType: string[] | null;
    sectionOwner: {
      node: {
        databaseId: number;
        title: string;
        uri: string;
      } | null;
    } | null;
    heroEyebrow: string | null;
    heroHeading: string | null;
    heroDescription: string | null;
    heroImage: {
      node: {
        databaseId: number;
        sourceUrl: string | null;
        altText: string | null;
      } | null;
    } | null;
    heroPrimaryButtonText: string | null;
    heroPrimaryButtonUrl: string | null;
    heroSecondaryButtonText: string | null;
    heroSecondaryButtonUrl: string | null;
    heroAlignment: string[] | null;
    heroVariant: string[] | null;
    navigationLogo?: {
      node: {
        databaseId: number;
        sourceUrl: string | null;
        altText: string | null;
      } | null;
    } | null;
    navigationItems?: string | null;
    navigationPrimaryButtonText?: string | null;
    navigationPrimaryButtonUrl?: string | null;
    navigationSecondaryButtonText?: string | null;
    navigationSecondaryButtonUrl?: string | null;
  } | null;
};

export type SiteNavigationConfig = {
  logo: { src: string; alt: string } | null;
  items: WebsiteNavigationItem[];
  primaryAction: { label: string; href: string } | null;
  secondaryAction: { label: string; href: string } | null;
};

export type WebsiteFooterData = {
  variant: "contact_form" | "multi_column" | "compact" | "cta";
  brandName: string | null;
  logo: { src: string; alt: string } | null;
  contactHeading: string | null;
  contactItems: { label: string; value: string; href?: string | null }[];
  socialLinks: { label: string; href: string }[];
  formHeading: string | null;
  formSubmitLabel: string | null;
  ctaHeading: string | null;
  ctaDescription: string | null;
  action: { label: string; href: string } | null;
  legalLinks: { label: string; href: string }[];
  copyright: string | null;
};

export type DraftSectionPreviewData = {
  id: number;
  title: string;
  slug: string | null;
  status: string;
  sectionConfiguration: {
    sectionType: string[] | null;
    sectionOrder: number | null;
    heroHeading: string | null;
    sectionOwner: {
      node: {
        databaseId: number;
        title: string;
        slug: string;
      } | null;
    } | null;
  } | null;
};

export type DraftPagePreviewData = {
  id: number;
  slug: string;
  status: string;
  title: string;
  content: string;
  websiteOwnerId: number;
  pageTemplate: PageTemplateId | null;
};

export type WebsiteData = {
  id: number;
  slug: string;
  title: string;
  websiteConfiguration: {
    websiteDomain: string | null;
    primaryColor: string | null;
    backgroundColor: string | null;
    fontFamily: string | null;
    layout: string[] | null;
  } | null;
};

export type WebsiteNavigationItem = {
  id: number;
  label: string;
  url: string;
  target: string | null;
  cssClasses: string[];
  order: number;
  connectedPage: {
    databaseId: number;
    slug: string;
    websiteId: number | null;
  } | null;
  children: WebsiteNavigationItem[];
};

export type WebsiteNavigation = {
  id: number;
  name: string;
  slug: string;
  items: WebsiteNavigationItem[];
};
