import { describe, expect, it } from "vitest";
import { filterStoreBrands } from "./storeDirectory";
describe("store brand browsing", () => {
  it("lets shoppers type LV to find Louis Vuitton", () => expect(filterStoreBrands("LV")).toEqual(["Louis Vuitton"]));
  it("matches Macys without punctuation", () => expect(filterStoreBrands("Macys")).toEqual(["Macy’s"]));
  it("includes the requested retailers when scrolling without a query", () => {
    expect(filterStoreBrands("")).toEqual(expect.arrayContaining(["Target", "Walmart", "Macy’s", "Ross Dress for Less", "Burlington", "PINK", "Nike", "Alo Yoga", "Burberry", "Louis Vuitton", "Gucci", "Tory Burch"]));
  });
  it("does not invent directory results for an unknown store", () => expect(filterStoreBrands("imaginary-shop-123")).toEqual([]));
});
