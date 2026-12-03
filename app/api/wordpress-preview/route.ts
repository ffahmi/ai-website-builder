import { draftMode } from "next/headers";
import { getDraftPagePreview } from "@/lib/wordpress";
import { isValidWordPressPreviewSignature } from "@/lib/preview-token";

export const instant = false;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pageIdValue = url.searchParams.get("page_id");
  const expiresValue = url.searchParams.get("expires");
  const signature = url.searchParams.get("signature");

  if (
    !pageIdValue ||
    !/^\d+$/.test(pageIdValue) ||
    !expiresValue ||
    !/^\d+$/.test(expiresValue) ||
    !signature
  ) {
    return new Response("Unauthorized preview", { status: 401 });
  }

  const pageId = Number(pageIdValue);
  const expires = Number(expiresValue);
  if (!isValidWordPressPreviewSignature(pageId, expires, signature)) {
    return new Response("Unauthorized preview", { status: 401 });
  }

  const page = await getDraftPagePreview(pageId);
  if (!page) return new Response("Draft page not found", { status: 404 });

  const draft = await draftMode();
  draft.enable();

  return Response.redirect(new URL(`/preview/${page.id}`, request.url), 303);
}
