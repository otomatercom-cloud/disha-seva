import { describe, expect, it } from "vitest";
import { safeHref } from "@/lib/link";

describe("safeHref", () => {
  it("allows paths and http(s)/mailto/tel", () => {
    expect(safeHref("/membership", "/")).toBe("/membership");
    expect(safeHref(" https://a.com/x ", "/")).toBe("https://a.com/x");
    expect(safeHref("mailto:a@b.com", "/")).toBe("mailto:a@b.com");
  });
  it("rejects unsafe or empty values", () => {
    for (const v of ["javascript:alert(1)", "data:text/html,x", "//evil.com", "", "about us"]) expect(safeHref(v, "/f")).toBe("/f");
  });
});

import { linksAfterLabels } from "@/components/admin/texts-editor";
describe("linksAfterLabels", () => {
  it("places link rows after their label", () => {
    const keys = ["nav.home", "nav.about", "nav.home.link", "nav.about.link", "home.intro", "home.intro.link"].map((key) => ({ key }));
    expect(linksAfterLabels(keys).map((r) => r.key)).toEqual(["nav.home", "nav.home.link", "nav.about", "nav.about.link", "home.intro", "home.intro.link"]);
  });
});
