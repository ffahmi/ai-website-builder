
import { Suspense } from "react";
import { connection } from "next/server";

import {
  getPages,
  getWebsiteSections,
} from "@/lib/wordpress";

import { getTenantByRoute } from "@/lib/tenant";
import SectionRenderer from "@/components/sections/SectionRenderer";

async function TenantContent({ site }: { site: string }) {
  await connection();

  const tenant = await getTenantByRoute(site);

  if (!tenant) {
    return (
      <main className="p-12">
        <h1 className="text-2xl font-bold">
          Website Not Found
        </h1>
        <p className="mt-2 text-gray-500">
          No tenant configured for route: {site}
        </p>
      </main>
    );
  }

  const pages = await getPages(tenant.databaseId);

  const pagesWithSections = await Promise.all(
    pages.map(async (page) => {
      const sections = await getWebsiteSections(page.id);

      return {
        ...page,
        sections,
      };
    })
  );

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: tenant.design.backgroundColor,
        fontFamily: tenant.design.fontFamily,
      }}
    >
      <header className="border-b px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1
            className="text-xl font-bold"
            style={{ color: tenant.design.primaryColor }}
          >
            {tenant.name}
          </h1>

          <span className="text-xs text-gray-500">
            {tenant.layout} layout
          </span>
        </div>
      </header>

      {pagesWithSections.map((page) => (
        <article key={page.id}>
          {page.sections.length > 0 ? (
            <div>
              {page.sections.map((section) => (
                <SectionRenderer
                  key={section.id}
                  section={section}
                  primaryColor={tenant.design.primaryColor}
                  backgroundColor={tenant.design.backgroundColor}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-7xl px-6 py-16">
              <h2 className="text-2xl font-semibold">
                {page.title.rendered}
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                No sections found for this page.
              </p>
            </div>
          )}
        </article>
      ))}
    </main>
  );
}

export default async function SitePage({
  params,
}: {
  params: Promise<{ site: string }>;
}) {
  const { site } = await params;

  return (
    <Suspense
      fallback={
        <p className="p-8 text-gray-500">
          Loading website...
        </p>
      }
    >
      <TenantContent site={site} />
    </Suspense>
  );
}
