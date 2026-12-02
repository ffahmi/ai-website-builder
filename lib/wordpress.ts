import "server-only";

import type {
  DraftSectionPreviewData,
  PageData,
  SectionData,
  WebsiteNavigation,
  WebsiteNavigationItem,
  WebsiteData,
} from "@/lib/types";

const WP_API_URL = process.env.WP_API_URL;

export type {
  DraftSectionPreviewData,
  PageData,
  SectionData,
  WebsiteNavigation,
  WebsiteNavigationItem,
  WebsiteData,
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

  return {
    id: page.databaseId,
    date: page.date,
    slug: page.slug,
    status: page.status,
    link: page.link,
    title: page.title,
    content: page.content,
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

  return data.sections.nodes
    .filter(
      (section) =>
        section.sectionConfiguration?.sectionOwner?.node?.databaseId ===
        pageId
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
