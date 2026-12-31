export const storeBrands = [
  "Target", "Walmart", "Macy’s", "Ross Dress for Less", "Burlington", "PINK", "Nike", "Alo Yoga", "Burberry", "Louis Vuitton", "Gucci", "Tory Burch",
  "Nordstrom", "Nordstrom Rack", "Bloomingdale’s", "Saks Fifth Avenue", "Dillard’s", "JCPenney", "Kohl’s", "T.J. Maxx", "Marshalls", "H&M", "Zara", "Uniqlo", "Old Navy", "Gap", "American Eagle", "Aerie", "Abercrombie & Fitch", "Hollister", "Forever 21", "Victoria’s Secret", "Lululemon", "Adidas", "Puma", "Under Armour", "Foot Locker", "JD Sports", "Finish Line", "New Balance", "Converse", "Vans", "Skechers", "DSW", "Coach", "Michael Kors", "Kate Spade", "Prada", "Dior", "Chanel", "Saint Laurent", "Versace", "Fendi", "Sephora", "Ulta Beauty", "Bath & Body Works", "Anthropologie", "Free People", "Express", "Banana Republic", "Ann Taylor", "LOFT", "Chico’s", "White House Black Market", "Levi’s", "BOSS", "Lacoste", "Tommy Hilfiger", "Calvin Klein", "Ralph Lauren", "Armani Exchange", "Guess", "Steve Madden", "Crocs", "UGG", "Aldo", "Nine West", "Sunglass Hut", "Pandora", "Kay Jewelers", "Zales", "Tiffany & Co.", "Apple", "Best Buy", "Dick’s Sporting Goods", "Academy Sports + Outdoors", "REI", "Sierra", "Five Below", "Carter’s", "The Children’s Place", "Primark", "ASICS", "Salomon", "Arc’teryx",
];
export function filterStoreBrands(query: string) {
  const normalized = query.toLowerCase().replace(/[’']/g, "").trim();
  const aliases: Record<string, string> = { lv: "louis vuitton", macys: "macys", ross: "ross", burlintan: "burlington", nikes: "nike", alo: "alo" };
  const term = aliases[normalized] ?? normalized;
  return storeBrands.filter((brand) => brand.toLowerCase().replace(/[’']/g, "").includes(term));
}
export type NearbyStore = { id: string; name: string; address: string; mapsUrl: string; kind?: "brand" };
