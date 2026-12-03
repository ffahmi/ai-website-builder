import "server-only";

import type {
  DraftSectionPreviewData,
  DraftPagePreviewData,
  PageData,
  SectionData,
  WebsiteNavigation,
  WebsiteNavigationItem,
  WebsiteData,
  SiteNavigationConfig,
  PageTemplateId,
  WebsiteFooterData,
} from "@/lib/types";

const WP_API_URL = process.env.WP_API_URL;

export type {
  DraftSectionPreviewData,
  DraftPagePreviewData,
  PageData,
  SectionData,
  WebsiteNavigation,
  WebsiteNavigationItem,
  WebsiteData,
  SiteNavigationConfig,
  PageTemplateId,
  WebsiteFooterData,
} from "@/lib/types";

// ============================================
// GRAPHQL RESPONSE
// ============================================

type GraphQLResponse<T> = {
  data?: T;
  errors?: {
    message: string;
  }[];
};

// ============================================
// GRAPHQL FETCH FUNCTION
// ============================================

async function fetchGraphQL<T>(
  query: string,
  variables?: Record<string, string>
): Promise<T> {
  if (!WP_API_URL) {
    throw new Error("WP_API_URL is missing");
  }

  const endpoint = `${WP_API_URL.replace(/\/+$/, "")}/graphql`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    next: {
      revalidate: 60,
      tags: ["wordpress-public"],
    },
  });

  if (!response.ok) {
    throw new Error(`WPGraphQL HTTP Error: ${response.status}`);
  }

  const result: GraphQLResponse<T> = await response.json();

  if (result.errors?.length) {
    throw new Error(
      `WPGraphQL Error: ${result.errors
        .map((error) => error.message)
        .join(", ")}`
    );
  }

  if (!result.data) {
    throw new Error("WPGraphQL returned no data");
  }

  return result.data;
}

async function fetchAuthenticatedPreviewGraphQL<T>(
  query: string,
  variables: Record<string, string>
): Promise<T> {
  const username = process.env.WP_GRAPHQL_USERNAME;
  const appPassword = process.env.WP_GRAPHQL_APP_PASSWORD;

  if (!WP_API_URL || !username || !appPassword) {
    throw new Error(
      "Authenticated WPGraphQL preview requires WP_API_URL, WP_GRAPHQL_USERNAME, and WP_GRAPHQL_APP_PASSWORD"
    );
  }

  const normalizedPassword = appPassword.replace(/\s/g, "");
  const authorization = Buffer.from(
    `${username}:${normalizedPassword}`,
    "utf8"
  ).toString("base64");
  const endpoint = `${WP_API_URL.replace(/\/+$/, "")}/graphql`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${authorization}`,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Authenticated WPGraphQL preview HTTP Error: ${response.status}`);
  }

  const result: GraphQLResponse<T> = await response.json();

  if (result.errors?.length) {
    throw new Error(
      `Authenticated WPGraphQL preview Error: ${result.errors
        .map((error) => error.message)
        .join(", ")}`
    );
  }

  if (!result.data) {
    throw new Error("Authenticated WPGraphQL preview returned no data");
  }

  return result.data;
}

// ============================================
// GRAPHQL QUERIES
// ============================================

const GET_PAGES_QUERY = `
  query GetPages {
    pages {
      nodes {
        databaseId
        date
        slug
        status
        link
        title
        content

        pageConfiguration {
          websiteOwner {
            node {
              databaseId
            }
          }
        }
      }
    }
  }
`;

const GET_PAGE_QUERY = `
  query GetPage($slug: String!) {
    pages(where: { name: $slug, status: PUBLISH }) {
      nodes {
        databaseId
        date
        slug
        status
        link
        title
        content

        pageConfiguration {
          websiteOwner {
            node {
              databaseId
            }
          }
        }
      }
    }
  }
`;

// Kept separate from the stable page query so existing routes keep working
// until Page Configuration is updated and exposes pageTemplate in WPGraphQL.
const GET_PAGE_TEMPLATE_QUERY = `
  query GetPageTemplate($id: ID!) {
    page(id: $id, idType: DATABASE_ID) {
      pageConfiguration {
        pageTemplate
      }
    }
  }
`;

const GET_WEBSITES_QUERY = `
  query GetWebsites {
    websites {
      nodes {
        databaseId
        slug
        title

        websiteConfiguration {
          websiteDomain
          primaryColor
          backgroundColor
          fontFamily
          layout
        }
      }
    }
  }
`;

const GET_WEBSITE_NAVIGATION_QUERY = `
  query GetWebsiteNavigation($slug: String!) {
    menus(first: 1, where: { slug: $slug }) {
      nodes {
        databaseId
        name
        slug
        menuItems(first: 100) {
          nodes {
            databaseId
            label
            url
            target
            cssClasses
            parentDatabaseId
            order
            connectedNode {
              node {
                __typename
                ... on Page {
                  databaseId
                  slug
                  pageConfiguration {
                    websiteOwner {
                      node {
                        ... on Website {
                          databaseId
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

// Footer fields are kept in their own query so the existing tenant query stays
// valid until the updated Website Configuration ACF group is imported.
const GET_WEBSITE_FOOTER_QUERY = `
  query GetWebsiteFooter {
    websites(first: 100) {
      nodes {
        databaseId
        websiteConfiguration {
          footerVariant
          footerLogo { node { databaseId sourceUrl altText } }
          footerBrandName
          footerContactHeading
          footerContactEmail
          footerContactPhone
          footerContactAddress
          footerSocialLinksText
          footerFormHeading
          footerFormSubmitLabel
          footerCopyright
          footerPrivacyLabel
          footerPrivacyUrl
          footerTermsLabel
          footerTermsUrl
          footerCtaHeading
          footerCtaDescription
          footerCtaButtonText
          footerCtaButtonUrl
        }
      }
    }
  }
`;

const GET_SECTIONS_QUERY = `
  query GetSections {
    sections(first: 100, where: { status: PUBLISH }) {
      nodes {
        databaseId
        title
        slug
        status
        content

        sectionConfiguration {
          sectionOrder
          sectionType

          sectionOwner {
            node {
              ... on Page {
                databaseId
                title
                uri
              }
            }
          }

          heroEyebrow
          heroHeading
          heroDescription

          heroImage {
            node {
              databaseId
              sourceUrl
              altText
            }
          }

          heroPrimaryButtonText
          heroPrimaryButtonUrl
          heroSecondaryButtonText
          heroSecondaryButtonUrl
          heroAlignment
          heroVariant
        }
      }
    }
  }
`;

async function getConfiguredPageTemplate(databaseId: number): Promise<PageTemplateId | null> {
  try {
    const data = await fetchGraphQL<{
      page?: {
        pageConfiguration?: {
          pageTemplate?: string | string[] | null;
        } | null;
      } | null;
    }>(GET_PAGE_TEMPLATE_QUERY, { id: String(databaseId) });
    const value = data.page?.pageConfiguration?.pageTemplate;
    const template = Array.isArray(value) ? value[0] : value;

    return template === "lumen_home" || template === "services_landing" || template === "company_profile"
      ? template
      : null;
  } catch {
    return null;
  }
}

// These optional fields are provided by the proposed Navigation fields in the
// Section Configuration ACF group. Keep this query isolated so an unimported
// field group cannot break the existing published section or menu queries.
const GET_NAVIGATION_SECTION_QUERY = `
  query GetNavigationSection {
    sections(first: 100, where: { status: PUBLISH }) {
      nodes {
        databaseId
        title
        sectionConfiguration {
          sectionOrder
          sectionType
          sectionOwner {
            node {
              ... on Page {
                databaseId
              }
            }
          }
          navigationLogo {
            node {
              databaseId
              sourceUrl
              altText
            }
          }
          navigationItems
          navigationPrimaryButtonText
          navigationPrimaryButtonUrl
          navigationSecondaryButtonText
          navigationSecondaryButtonUrl
        }
      }
    }
  }
`;

const GET_DRAFT_SECTION_PREVIEW_QUERY = `
  query DraftSection($id: ID!) {
    section(id: $id, idType: DATABASE_ID) {
      databaseId
      title
      slug
      status
      sectionConfiguration {
        sectionType
        sectionOrder
        heroHeading
        sectionOwner {
          node {
            ... on Page {
              databaseId
              title
              slug
            }
          }
        }
      }
    }
  }
`;

const GET_DRAFT_PAGE_PREVIEW_QUERY = `
  query DraftPagePreview($id: ID!) {
    page(id: $id, idType: DATABASE_ID) {
      databaseId
      slug
      status
      title
      content
      pageConfiguration {
        websiteOwner {
          node {
            databaseId
          }
        }
      }
    }
  }
`;

const GET_PREVIEW_SECTIONS_QUERY = `
  query PreviewSections {
    sections(first: 100, where: { status: [PUBLISH, DRAFT] }) {
      nodes {
        databaseId
        title
        slug
        status
        content
        sectionConfiguration {
          sectionOrder
          sectionType
          sectionOwner {
            node {
              ... on Page {
                databaseId
                title
                uri
              }
            }
          }
          heroEyebrow
          heroHeading
          heroDescription
          heroImage {
            node {
              databaseId
              sourceUrl
              altText
            }
          }
          heroPrimaryButtonText
          heroPrimaryButtonUrl
          heroSecondaryButtonText
          heroSecondaryButtonUrl
          heroAlignment
          heroVariant
        }
      }
    }
  }
`;

// ============================================
// GET PAGES BY WEBSITE ID
// ============================================

export async function getPages(
  websiteId: number
): Promise<PageData[]> {
  const data = await fetchGraphQL<{
    pages?: {
      nodes: {
        databaseId: number;
        date: string;
        slug: string;
        status: string;
        link: string;
        title: string;
        content: string;
        pageConfiguration: {
          websiteOwner: {
            node: {
              databaseId: number;
            } | null;
          } | null;
        } | null;
      }[];
    };
  }>(GET_PAGES_QUERY);

  if (!data.pages) {
    throw new Error("WPGraphQL returned no pages data");
  }

  return data.pages.nodes
    .filter(
      (page) =>
        page.pageConfiguration?.websiteOwner?.node?.databaseId ===
        websiteId
    )
    .map((page) => ({
      id: page.databaseId,
      date: page.date,
      slug: page.slug,
      status: page.status,
      link: page.link,
      title: page.title,
      content: page.content,
      pageTemplate: null,
    }));
}

export async function getPage(
  websiteId: number,
  slug: string
): Promise<PageData | null> {
  const data = await fetchGraphQL<{
    pages?: {
      nodes: {
        databaseId: number;
        date: string;
        slug: string;
        status: string;
        link: string;
        title: string;
        content: string;
        pageConfiguration: {
          websiteOwner: {
            node: {
              databaseId: number;
            } | null;
          } | null;
        } | null;
      }[];
    };
  }>(GET_PAGE_QUERY, { slug });

  if (!data.pages) {
    throw new Error("WPGraphQL returned no page data");
  }

  const page = data.pages.nodes.find(
    (candidate) =>
      candidate.slug === slug &&
      candidate.status === "publish" &&
      candidate.pageConfiguration?.websiteOwner?.node?.databaseId ===
        websiteId
  );

  if (!page) {
    return null;
  }

  const pageTemplate = await getConfiguredPageTemplate(page.databaseId);

  return {
    id: page.databaseId,
    date: page.date,
    slug: page.slug,
    status: page.status,
    link: page.link,
    title: page.title,
    content: page.content,
    pageTemplate,
  };
}

// ============================================
// GET ALL WEBSITES
// ============================================

export async function getWebsites(): Promise<WebsiteData[]> {
  const data = await fetchGraphQL<{
    websites?: {
      nodes: {
        databaseId: number;
        slug: string;
        title: string;
        websiteConfiguration: WebsiteData["websiteConfiguration"];
      }[];
    };
  }>(GET_WEBSITES_QUERY);

  if (!data.websites) {
    throw new Error("WPGraphQL returned no websites data");
  }

  return data.websites.nodes.map((website) => ({
    id: website.databaseId,
    slug: website.slug,
    title: website.title,
    websiteConfiguration: website.websiteConfiguration,
  }));
}

// Navigation uses native WordPress menus exposed by WPGraphQL. The menu
// slug follows the existing Website slug so each tenant gets its own menu.
export async function getWebsiteNavigation(
  menuSlug: string
): Promise<WebsiteNavigation | null> {
  const data = await fetchGraphQL<{
    menus?: {
      nodes: {
        databaseId: number;
        name: string;
        slug: string;
        menuItems: {
          nodes: {
            databaseId: number;
            label: string;
            url: string;
            target: string | null;
            cssClasses: string[] | null;
            parentDatabaseId: number | null;
            order: number;
            connectedNode: {
              node: {
                __typename: string;
                databaseId?: number;
                slug?: string;
                pageConfiguration?: {
                  websiteOwner?: {
                    node: { databaseId: number } | null;
                  } | null;
                } | null;
              };
            } | null;
          }[];
        };
      }[];
    };
  }>(GET_WEBSITE_NAVIGATION_QUERY, { slug: menuSlug });

  const menu = data.menus?.nodes[0];
  if (!menu) return null;

  const itemsById = new Map<number, WebsiteNavigationItem>();
  const roots: WebsiteNavigationItem[] = [];
  const orderedItems = [...menu.menuItems.nodes].sort((a, b) => a.order - b.order);

  for (const item of orderedItems) {
    itemsById.set(item.databaseId, {
      id: item.databaseId,
      label: item.label,
      url: item.url,
      target: item.target,
      cssClasses: item.cssClasses ?? [],
      order: item.order,
      connectedPage:
        item.connectedNode?.node.__typename === "Page" &&
        item.connectedNode.node.databaseId !== undefined &&
        item.connectedNode.node.slug !== undefined
          ? {
              databaseId: item.connectedNode.node.databaseId,
              slug: item.connectedNode.node.slug,
              websiteId:
                item.connectedNode.node.pageConfiguration?.websiteOwner?.node
                  ?.databaseId ?? null,
            }
          : null,
      children: [],
    });
  }

  for (const item of orderedItems) {
    const mappedItem = itemsById.get(item.databaseId);
    if (!mappedItem) continue;

    const parent = item.parentDatabaseId
      ? itemsById.get(item.parentDatabaseId)
      : undefined;

    if (parent) {
      parent.children.push(mappedItem);
    } else {
      roots.push(mappedItem);
    }
  }

  return {
    id: menu.databaseId,
    name: menu.name,
    slug: menu.slug,
    items: roots,
  };
}

function isSafeNavigationUrl(value: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|#)/i.test(value) ||
    (value.startsWith("/") && !value.startsWith("//"));
}

function parseFooterLinks(value: string | null | undefined): WebsiteFooterData["socialLinks"] {
  if (!value) return [];
  return value.split(/\r?\n/).flatMap((line) => {
    const separator = line.indexOf("|");
    if (separator < 1) return [];
    const label = line.slice(0, separator).trim();
    const href = line.slice(separator + 1).trim();
    if (!label || !isSafeNavigationUrl(href)) return [];
    return [{ label, href }];
  });
}

export async function getWebsiteFooter(websiteId: number): Promise<WebsiteFooterData | null> {
  try {
    const data = await fetchGraphQL<{
      websites?: {
        nodes: {
          databaseId: number;
          websiteConfiguration: {
            footerVariant: string[] | null;
            footerLogo: { node: { sourceUrl: string | null; altText: string | null } | null } | null;
            footerBrandName: string | null;
            footerContactHeading: string | null;
            footerContactEmail: string | null;
            footerContactPhone: string | null;
            footerContactAddress: string | null;
            footerSocialLinksText: string | null;
            footerFormHeading: string | null;
            footerFormSubmitLabel: string | null;
            footerCopyright: string | null;
            footerPrivacyLabel: string | null;
            footerPrivacyUrl: string | null;
            footerTermsLabel: string | null;
            footerTermsUrl: string | null;
            footerCtaHeading: string | null;
            footerCtaDescription: string | null;
            footerCtaButtonText: string | null;
            footerCtaButtonUrl: string | null;
          } | null;
        }[];
      };
    }>(GET_WEBSITE_FOOTER_QUERY);

    const config = data.websites?.nodes.find((website) => website.databaseId === websiteId)?.websiteConfiguration;
    if (!config) return null;

    const hasConfiguredContent = Boolean(
      config.footerLogo?.node?.sourceUrl || config.footerBrandName?.trim() ||
      config.footerContactEmail?.trim() || config.footerContactPhone?.trim() ||
      config.footerContactAddress?.trim() || config.footerSocialLinksText?.trim() ||
      config.footerCopyright?.trim() || config.footerPrivacyUrl?.trim() ||
      config.footerTermsUrl?.trim() || config.footerCtaHeading?.trim() ||
      config.footerCtaButtonText?.trim()
    );
    if (!hasConfiguredContent) return null;

    const safeLegalLink = (label: string | null, href: string | null) =>
      label?.trim() && href?.trim() && isSafeNavigationUrl(href.trim())
        ? { label: label.trim(), href: href.trim() }
        : null;
    const variant = config.footerVariant?.[0]?.toLowerCase();
    const email = config.footerContactEmail?.trim() || null;
    const phone = config.footerContactPhone?.trim() || null;
    const address = config.footerContactAddress?.trim() || null;

    return {
      variant: variant === "multi_column" || variant === "compact" || variant === "cta" ? variant : "contact_form",
      brandName: config.footerBrandName?.trim() || null,
      logo: config.footerLogo?.node?.sourceUrl
        ? { src: config.footerLogo.node.sourceUrl, alt: config.footerLogo.node.altText || "" }
        : null,
      contactHeading: config.footerContactHeading?.trim() || "Get in Touch",
      contactItems: [
        ...(email ? [{ label: "Email", value: email, href: `mailto:${email}` }] : []),
        ...(phone ? [{ label: "Phone", value: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` }] : []),
        ...(address ? [{ label: "Address", value: address }] : []),
      ],
      socialLinks: parseFooterLinks(config.footerSocialLinksText),
      formHeading: config.footerFormHeading?.trim() || "Discover our comprehensive services",
      formSubmitLabel: config.footerFormSubmitLabel?.trim() || "Submit",
      ctaHeading: config.footerCtaHeading?.trim() || null,
      ctaDescription: config.footerCtaDescription?.trim() || null,
      action: config.footerCtaButtonText?.trim() && config.footerCtaButtonUrl?.trim() && isSafeNavigationUrl(config.footerCtaButtonUrl.trim())
        ? { label: config.footerCtaButtonText.trim(), href: config.footerCtaButtonUrl.trim() }
        : null,
      legalLinks: [
        safeLegalLink(config.footerPrivacyLabel, config.footerPrivacyUrl),
        safeLegalLink(config.footerTermsLabel, config.footerTermsUrl),
      ].filter((link): link is { label: string; href: string } => link !== null),
      copyright: config.footerCopyright?.trim() || null,
    };
  } catch {
    // The optional Website footer fields may not be available in WPGraphQL yet.
    return null;
  }
}

function parseNavigationItems(value: string | null | undefined): WebsiteNavigationItem[] {
  if (!value) return [];

  const roots: WebsiteNavigationItem[] = [];
  const parents: { indent: number; item: WebsiteNavigationItem }[] = [];
  let order = 0;

  for (const [lineIndex, rawLine] of value.split(/\r?\n/).entries()) {
    const line = rawLine.trim();
    if (!line) continue;

    const separator = line.indexOf("|");
    if (separator < 1) continue;

    const label = line.slice(0, separator).trim();
    const url = line.slice(separator + 1).trim();
    if (!label || !url || !isSafeNavigationUrl(url)) continue;

    const indent = rawLine.length - rawLine.trimStart().length;
    const item: WebsiteNavigationItem = {
      id: -(lineIndex + 1),
      label,
      url,
      target: null,
      cssClasses: [],
      order: order++,
      connectedPage: null,
      children: [],
    };

    while (parents.length && parents[parents.length - 1].indent >= indent) {
      parents.pop();
    }

    const parent = parents[parents.length - 1]?.item;
    if (parent) parent.children.push(item);
    else roots.push(item);
    parents.push({ indent, item });
  }

  return roots;
}

function navigationAction(label: string | null | undefined, href: string | null | undefined) {
  return label?.trim() && href?.trim() && isSafeNavigationUrl(href.trim())
    ? { label: label.trim(), href: href.trim() }
    : null;
}

/**
 * Reads the published Navigation Section attached to a tenant's Home page.
 * Returns null when the optional ACF fields have not been imported/exposed;
 * callers should then retain the existing native WordPress menu as fallback.
 */
export async function getWebsiteNavigationSection(
  homePageId: number
): Promise<SiteNavigationConfig | null> {
  try {
    const data = await fetchGraphQL<{
      sections?: {
        nodes: {
          databaseId: number;
          title: string;
          sectionConfiguration: {
            sectionOrder: number | null;
            sectionType: string[] | null;
            sectionOwner: { node: { databaseId: number } | null } | null;
            navigationLogo: { node: { sourceUrl: string | null; altText: string | null } | null } | null;
            navigationItems: string | null;
            navigationPrimaryButtonText: string | null;
            navigationPrimaryButtonUrl: string | null;
            navigationSecondaryButtonText: string | null;
            navigationSecondaryButtonUrl: string | null;
          } | null;
        }[];
      };
    }>(GET_NAVIGATION_SECTION_QUERY);

    const section = data.sections?.nodes
      .filter((candidate) =>
        candidate.sectionConfiguration?.sectionOwner?.node?.databaseId === homePageId &&
        candidate.sectionConfiguration.sectionType?.[0]?.toLowerCase() === "navigation"
      )
      .sort((a, b) =>
        (a.sectionConfiguration?.sectionOrder ?? 0) -
        (b.sectionConfiguration?.sectionOrder ?? 0)
      )[0];
    const config = section?.sectionConfiguration;
    if (!config) return null;

    const logo = config.navigationLogo?.node?.sourceUrl;
    return {
      logo: logo
        ? { src: logo, alt: config.navigationLogo?.node?.altText || "" }
        : null,
      items: parseNavigationItems(config.navigationItems),
      primaryAction: navigationAction(
        config.navigationPrimaryButtonText,
        config.navigationPrimaryButtonUrl
      ),
      secondaryAction: navigationAction(
        config.navigationSecondaryButtonText,
        config.navigationSecondaryButtonUrl
      ),
    };
  } catch {
    return null;
  }
}

// ============================================
// GET SECTIONS BY PAGE ID
// ============================================

export async function getWebsiteSections(
  pageId: number
): Promise<SectionData[]> {
  const data = await fetchGraphQL<{
    sections?: {
      nodes: {
        databaseId: number;
        title: string;
        slug: string;
        status: string;
        content: string;
        sectionConfiguration: SectionData["sectionConfiguration"];
      }[];
    };
  }>(GET_SECTIONS_QUERY);

  if (!data.sections) {
    throw new Error("WPGraphQL returned no sections data");
  }

  const selectedSections = data.sections.nodes
    .filter(
      (section) =>
        section.sectionConfiguration?.sectionOwner?.node?.databaseId ===
          pageId &&
        section.sectionConfiguration?.sectionType?.[0]?.toLowerCase() !== "navigation"
    )
    .sort(
      (a, b) =>
        (a.sectionConfiguration?.sectionOrder ?? 0) -
        (b.sectionConfiguration?.sectionOrder ?? 0)
    )
    .map((section) => ({
      id: section.databaseId,
      title: section.title,
      slug: section.slug,
      status: section.status,
      content: section.content,
      sectionConfiguration: section.sectionConfiguration,
    }));

  return selectedSections;
}

export async function getDraftSectionPreview(
  databaseId: number
): Promise<DraftSectionPreviewData | null> {
  const data = await fetchAuthenticatedPreviewGraphQL<{
    section: {
      databaseId: number;
      title: string;
      slug: string;
      status: string;
      sectionConfiguration: DraftSectionPreviewData["sectionConfiguration"];
    } | null;
  }>(GET_DRAFT_SECTION_PREVIEW_QUERY, { id: String(databaseId) });

  const section = data.section;

  if (!section || section.status.toLowerCase() !== "draft") {
    return null;
  }

  return {
    id: section.databaseId,
    title: section.title,
    slug: section.slug,
    status: section.status,
    sectionConfiguration: section.sectionConfiguration,
  };
}

export async function getDraftPagePreview(
  databaseId: number
): Promise<DraftPagePreviewData | null> {
  const data = await fetchAuthenticatedPreviewGraphQL<{
    page: {
      databaseId: number;
      slug: string;
      status: string;
      title: string;
      content: string;
      pageConfiguration: {
        websiteOwner: { node: { databaseId: number } | null } | null;
      } | null;
    } | null;
  }>(GET_DRAFT_PAGE_PREVIEW_QUERY, { id: String(databaseId) });

  const page = data.page;
  const ownerId = page?.pageConfiguration?.websiteOwner?.node?.databaseId;
  if (!page || page.status.toLowerCase() !== "draft" || !ownerId) return null;

  return {
    id: page.databaseId,
    slug: page.slug,
    status: page.status,
    title: page.title,
    content: page.content,
    websiteOwnerId: ownerId,
    pageTemplate: null,
  };
}

export async function getPreviewSections(pageId: number): Promise<SectionData[]> {
  const data = await fetchAuthenticatedPreviewGraphQL<{
    sections?: {
      nodes: {
        databaseId: number;
        title: string;
        slug: string;
        status: string;
        content: string;
        sectionConfiguration: SectionData["sectionConfiguration"];
      }[];
    };
  }>(GET_PREVIEW_SECTIONS_QUERY, {});

  const selectedSections = (data.sections?.nodes ?? [])
    .filter(
      (section) =>
        section.sectionConfiguration?.sectionOwner?.node?.databaseId === pageId &&
        section.sectionConfiguration?.sectionType?.[0]?.toLowerCase() !== "navigation"
    )
    .sort(
      (a, b) =>
        (a.sectionConfiguration?.sectionOrder ?? 0) -
        (b.sectionConfiguration?.sectionOrder ?? 0)
    )
    .map((section) => ({
      id: section.databaseId,
      title: section.title,
      slug: section.slug,
      status: section.status,
      content: section.content,
      sectionConfiguration: section.sectionConfiguration,
    }));

  return selectedSections;
}
