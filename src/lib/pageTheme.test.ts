import { describe, expect, it } from "vitest";
import { pageTheme } from "./pageTheme";

describe("page theme boundaries", () => {
  it.each(["/", "/home", "/home/", "/shop"])("keeps home %s unchanged", path => {
    expect(pageTheme(path)).toBe("classic");
  });
  it.each(["/mirror", "/mirror/preorder", "/mirror/checkout", "/tryon", "/tryon/live"])("keeps mirror-related %s unchanged", path => {
    expect(pageTheme(path)).toBe("classic");
  });
  it.each(["/extensions", "/stylists", "/discover", "/stylist/example", "/auth", "/checkout", "/gallery", "/deals", "/provider/dashboard"])("applies the beauty palette to %s", path => {
    expect(pageTheme(path)).toBe("beauty");
  });
});