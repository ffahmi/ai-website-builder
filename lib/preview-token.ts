import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_TOKEN_LIFETIME_SECONDS = 5 * 60;

export function isValidWordPressPreviewSignature(
  pageId: number,
  expires: number,
  signature: string,
  now = Math.floor(Date.now() / 1000)
): boolean {
  const secret = process.env.WP_PREVIEW_SECRET;
  if (!secret || !Number.isSafeInteger(pageId) || pageId < 1) return false;
  if (!Number.isSafeInteger(expires) || expires <= now) return false;
  if (expires - now > MAX_TOKEN_LIFETIME_SECONDS) return false;
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = createHmac("sha256", secret)
    .update(`page:${pageId}:${expires}`)
    .digest();
  const supplied = Buffer.from(signature, "hex");

  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
