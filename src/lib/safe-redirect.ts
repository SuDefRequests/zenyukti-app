const ENCODED_SLASH_RE = /(?:%2f|%5c|%252f|%255c)/i;
const LEADING_SLASH_OR_BACKSLASH_RE = /^[\\/]{2}/;

/** Resolve a user-controlled redirect to a same-origin path, or "/". */
export function safeRedirect(
  raw: string | null | undefined,
  origin: string,
): string {
  if (!raw) return "/";

  // Reject raw leading whitespace before relative/scheme inputs to avoid
  // parser/router discrepancies between `new URL` and downstream handlers.
  if (/^\s/.test(raw)) return "/";

  let base: URL;
  let target: URL;
  try {
    base = new URL(origin);
    if (base.protocol !== "http:" && base.protocol !== "https:") return "/";
    target = new URL(raw, base);
  } catch {
    return "/";
  }

  if (target.origin !== base.origin) return "/";
  if (target.protocol !== "http:" && target.protocol !== "https:") return "/";

  // Block protocol-relative or backslash-prefixed paths even on same-origin URLs.
  if (LEADING_SLASH_OR_BACKSLASH_RE.test(target.pathname)) return "/";

  // Guard against single- and double-encoded slashes/backslashes in the path.
  if (ENCODED_SLASH_RE.test(target.pathname)) return "/";

  // Also check decoded pathname in case a framework/router decodes once.
  try {
    const decodedPathname = decodeURIComponent(target.pathname);
    if (
      LEADING_SLASH_OR_BACKSLASH_RE.test(decodedPathname) ||
      ENCODED_SLASH_RE.test(decodedPathname)
    ) {
      return "/";
    }
  } catch {
    return "/";
  }

  return `${target.pathname}${target.search}${target.hash}`;
}