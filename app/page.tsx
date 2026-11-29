
import { Suspense } from "react";
import { connection } from "next/server";
import { headers } from "next/headers";

import { getPages } from "@/lib/wordpress";
import { getTenantByDomain } from "@/lib/tenant";

async function TenantContent() {
  await connection();

  // Get the visitor's hostname
  const headersList = await headers();
  const host = headersList.get("host") ?? "";

  // Resolve tenant based on domain
  const tenant = getTenantByDomain(host);

  // Handle unknown domains
  if (!tenant) {
    return (
      <main className="p-12">
        <h1 className="text-2xl font-bold">
          Website Not Found
        </h1>
        <p className="mt-2 text-gray-500">
          No tenant configured for domain: {host}
        </p>
      </main>
    );
  }

  // Fetch WordPress content
  const pages = await getPages();

  return (
    <main
      className="mx-auto min-h-screen max-w-5xl px-6 py-12"
      style={{
        backgroundColor: tenant.design.backgroundColor,
        fontFamily: tenant.design.fontFamily,
      }}
    >
      <header className="mb-10 border-b pb-6">
        <p className="mb-2 text-sm text-gray-500">
          Tenant: {tenant.id}
        </p>

        <h1
          className="text-3xl font-bold"
          style={{ color: tenant.design.primaryColor }}
        >
          {tenant.name}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Domain: {host}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Layout: {tenant.layout}
        </p>
      </header>

      <section className="space-y-8">
        {pages.map((page) => (
          <article
            key={page.id}
            className="border-b pb-8"
          >
            <h2
              className="mb-3 text-2xl font-semibold"
              style={{ color: tenant.design.primaryColor }}
            >
              {page.title.rendered}
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Slug: {page.slug}
            </p>

            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{
                __html: page.content.rendered,
              }}
            />
          </article>
        ))}
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-gray-500">
          Loading website...
        </p>
      }
    >
      <TenantContent />
    </Suspense>
  );
}
