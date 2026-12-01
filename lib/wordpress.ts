
const WP_API_URL = process.env.WP_API_URL;

// ============================================
// TYPES
// ============================================

export type WPPage = {
  id: number;
  date: string;
  slug: string;
  status: string;
  link: string;
  title: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
};

export type WPWebsite = {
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

export type WPSection = {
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
  } | null;
};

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

async function fetchGraphQL<T>(query: string): Promise<T> {
  if (!WP_API_URL) {
    throw new Error("WP_API_URL is missing");
  }

  const endpoint = `${WP_API_URL.replace(/\/+$/, "")}/graphql`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
    next: {
      revalidate: 60,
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

// ============================================
// GET PAGES BY WEBSITE ID
// ============================================

export async function getPages(
  websiteId: number
): Promise<WPPage[]> {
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
      title: {
        rendered: page.title,
      },
      content: {
        rendered: page.content,
      },
    }));
}

// ============================================
// GET ALL WEBSITES
// ============================================

export async function getWebsites(): Promise<WPWebsite[]> {
  const data = await fetchGraphQL<{
    websites?: {
      nodes: {
        databaseId: number;
        slug: string;
        title: string;
        websiteConfiguration: WPWebsite["websiteConfiguration"];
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

// ============================================
// GET SECTIONS BY PAGE ID
// ============================================

export async function getWebsiteSections(
  pageId: number
): Promise<WPSection[]> {
  const data = await fetchGraphQL<{
    sections?: {
      nodes: {
        databaseId: number;
        title: string;
        slug: string;
        status: string;
        content: string;
        sectionConfiguration: WPSection["sectionConfiguration"];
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
