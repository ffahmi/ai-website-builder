import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";

const PUBLIC_TENANT_PATHS = [
  "/",
  "/nz",
  "/nz/services",
  "/au",
  "/au/services",
] as const;

function isAuthorized(request: Request, secret: string): boolean {
  const providedSecret = request.headers.get("x-wp-revalidation-secret");

  if (!providedSecret) return false;

  const expected = Buffer.from(secret, "utf8");
  const provided = Buffer.from(providedSecret, "utf8");

  return (
    expected.length === provided.length && timingSafeEqual(expected, provided)
  );
}

export async function POST(request: Request) {
  const secret = process.env.WP_REVALIDATE_SECRET;

  if (!secret) {
    return Response.json(
      { revalidated: false, error: "Revalidation is not configured" },
      { status: 503 }
    );
  }

  if (!isAuthorized(request, secret)) {
    return Response.json(
      { revalidated: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  revalidateTag("wordpress-public", { expire: 0 });
  for (const path of PUBLIC_TENANT_PATHS) {
    revalidatePath(path);
  }

  return Response.json({ revalidated: true });
}
