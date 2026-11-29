
const WP_API_URL = process.env.WP_API_URL;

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

type GraphQLResponse = {
  data?: {
    pages?: {
      nodes: {
        databaseId: number;
        date: string;
        slug: string;
        status: string;
        link: string;
        title: string;
        content: string;
      }[];
    };
  };
  errors?: {
    message: string;
  }[];
};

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
      }
    }
  }
`;

export async function getPages(): Promise<WPPage[]> {
  if (!WP_API_URL) {
    throw new Error("WP_API_URL is missing");
  }

  const baseUrl = WP_API_URL.replace(/\/+$/, "");
  const endpoint = `${baseUrl}/graphql`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: GET_PAGES_QUERY,
    }),
    next: {
      revalidate: 60,
    },
  });

  if (!response.ok) {
    throw new Error(`WPGraphQL HTTP Error: ${response.status}`);
  }

  const result: GraphQLResponse = await response.json();

  if (result.errors?.length) {
    throw new Error(
      `WPGraphQL Error: ${result.errors
        .map((error) => error.message)
        .join(", ")}`
    );
  }

  const pages = result.data?.pages?.nodes;

  if (!pages) {
    throw new Error("WPGraphQL returned no pages data");
  }

  return pages.map((page) => ({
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
