import { describe, expect, it } from "vitest";
import { safeRedirect } from "@/lib/safe-redirect";

const ORIGIN = "https://app.zenyukti.in";

describe("safeRedirect", () => {
  it("keeps same-origin paths", () => {
    expect(safeRedirect("/dashboard", ORIGIN)).toBe("/dashboard");
    expect(safeRedirect("/people?q=a#top", ORIGIN)).toBe("/people?q=a#top");
    expect(safeRedirect("dashboard", ORIGIN)).toBe("/dashboard");
    expect(safeRedirect("/dashboard?next=/settings#top", ORIGIN)).toBe("/dashboard?next=/settings#top");
  });

  it("keeps same-origin absolute URLs as paths", () => {
    expect(safeRedirect("https://app.zenyukti.in/ok?a=1", ORIGIN)).toBe("/ok?a=1");
    expect(safeRedirect("https://app.zenyukti.in/ok?a=1", `${ORIGIN}/`)).toBe("/ok?a=1");
  });

  it("falls back to / for external URLs", () => {
    expect(safeRedirect("https://evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("//evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("/\\evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("https://app.zenyukti.in@evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("  //evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("\t//evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("  https://evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect(" /dashboard", ORIGIN)).toBe("/");
    expect(safeRedirect("http://[invalid", ORIGIN)).toBe("/");
  });

  it("rejects same-origin URLs with protocol-relative paths", () => {
    expect(safeRedirect("https://app.zenyukti.in//evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("https://app.zenyukti.in/\\evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("///evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("https://app.zenyukti.in///evil.com", ORIGIN)).toBe("/");
  });

  it("falls back to / for percent-encoded slashes and backslashes", () => {
    expect(safeRedirect("/%2f/evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("/%5cevil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("/%252f/evil.com", ORIGIN)).toBe("/");
    expect(safeRedirect("/%255cevil.com", ORIGIN)).toBe("/");
  });

  it("falls back to / for non-http(s) schemes", () => {
    expect(safeRedirect("javascript:alert(1)", ORIGIN)).toBe("/");
    expect(safeRedirect("data:text/html,<script>alert(1)</script>", ORIGIN)).toBe("/");
  });

  it("defaults to / when missing", () => {
    expect(safeRedirect(null, ORIGIN)).toBe("/");
    expect(safeRedirect(undefined, ORIGIN)).toBe("/");
    expect(safeRedirect("", ORIGIN)).toBe("/");
  });
});
