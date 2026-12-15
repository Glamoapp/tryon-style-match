import { useState, useEffect, useMemo } from "react";
import { SEO } from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingCart, Loader2, ArrowLeft, Package, Zap, Tag, Gift, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { VendorProductDialog } from "@/components/VendorProductDialog";
import { matchingHairVariant, readHairSelection, type HairVariant } from "@/lib/hairProductMatching";
import shopHair from "@/assets/shop-hair-cutout.png";

type VendorProduct = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  category: string | null;
  hair_type?: string | null;
  inventory_count?: number;
  variants?: HairVariant[];
  image_urls: string[];
  vendor_id: string;
  vendor?: { full_name: string };
  deals?: { deal_title: string; discount_percent: number | null; discount_amount: number | null }[];
};

const ExtensionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterQuery = searchParams.get("q")?.toLowerCase() || "";
  const hairSelection = useMemo(() => readHairSelection(searchParams), [searchParams]);
  const [vendorProducts, setVendorProducts] = useState<VendorProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendorProduct, setSelectedVendorProduct] = useState<VendorProduct | null>(null);

  useEffect(() => {
    fetchVendorProducts().finally(() => setLoading(false));
  }, []);

  async function fetchVendorProducts() {
    try {
      const { data } = await supabase
        .from("vendor_products")
        .select("*, vendor:profiles!vendor_products_vendor_id_fkey(full_name), variants:vendor_product_variants(id, length, color, is_active, inventory_count)")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (data) {
        const productIds = data.map((p: any) => p.id);
        const { data: deals } = await supabase
          .from("vendor_deals")
          .select("*")
          .in("product_id", productIds)
          .eq("is_active", true);

        const dealsMap = new Map<string, any[]>();
        deals?.forEach((d: any) => {
          const existing = dealsMap.get(d.product_id) || [];
          existing.push(d);
          dealsMap.set(d.product_id, existing);
        });

        setVendorProducts(data.map((p: any) => ({ ...p, deals: dealsMap.get(p.id) || [] })));
      }
    } catch (err) {
      console.error("Failed to fetch vendor products:", err);
    }
  }

  const getEffectivePrice = (p: VendorProduct) => {
    const deal = p.deals?.[0];
    if (!deal) return p.price;
    if (deal.discount_percent) return p.price * (1 - deal.discount_percent / 100);
    if (deal.discount_amount) return Math.max(0, p.price - deal.discount_amount);
    return p.price;
  };

  const filteredVendor = useMemo(() => {
    return vendorProducts.filter(p => {
      if (hairSelection && matchingHairVariant(p, hairSelection) === undefined) return false;
      if (!filterQuery) return true;
      const text = `${p.title} ${p.description || ""} ${p.category || ""}`.toLowerCase();
      return text.includes(filterQuery);
    });
  }, [vendorProducts, filterQuery, hairSelection]);

  const hasProducts = filteredVendor.length > 0;

  return (
    <div className="hair-boutique min-h-screen bg-background">
      <SEO title="Premium Hair Extensions & Beauty Products | NEXTLOOK" description="Shop curated bundles, frontals, wigs, K-tips, and beauty products from trusted vendors. Fast delivery to your door." path="/extensions" />
      <Navbar />
      <div className="pt-24 pb-16 md:pt-20">
        <div className="container mx-auto px-6">
          <div className="mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground font-body mb-4">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <motion.div className="hair-boutique-feature relative grid overflow-hidden rounded-3xl border border-border md:grid-cols-[1.1fr_0.9fr]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="relative z-10 px-7 py-10 md:px-12 md:py-16">
              <span className="boutique-kicker text-xs font-semibold uppercase tracking-[0.25em]">NEXTLOOK • THE HAIR EDIT</span>
              <h1 className="boutique-heading text-5xl md:text-7xl font-logo font-bold uppercase leading-[0.95] tracking-tight mt-5">
                {hairSelection ? "Hair Matching Your Try-On" : <>YOUR HAIR.<br />YOUR MOMENT.</>}
              </h1>
              <p className="text-muted-foreground mt-5 max-w-md font-body text-base leading-relaxed">
                {hairSelection ? [hairSelection.style, hairSelection.color, hairSelection.length, hairSelection.texture].filter(Boolean).join(" · ") : "Soft waves. Sleek lengths. A look that’s entirely you. Discover hair extensions and beauty essentials from our verified vendors."}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button className="boutique-action rounded-full px-7 h-12" onClick={() => document.getElementById("hair-collection")?.scrollIntoView({ behavior: "smooth" })}>Shop the collection <ArrowRight /></Button>
                <Button asChild variant="outline" className="rounded-full px-6 h-12"><Link to="/stylists">Find your stylist</Link></Button>
              </div>
              </div>
              <div className="relative min-h-[280px] md:min-h-[420px]">
                <div className="boutique-halo absolute inset-x-5 bottom-0 top-4 rounded-t-full" />
                <img src={shopHair} alt="Long body-wave hair inspiration" className="absolute inset-0 h-full w-full object-contain object-bottom" />
              </div>
            </motion.div>
            <div className="boutique-details flex flex-wrap justify-center gap-x-8 gap-y-3 border-b border-border py-5 text-xs font-semibold uppercase tracking-[0.12em]">
              <span>Bundles & extensions</span><span>Wigs & frontals</span><span>Your look, your way</span>
            </div>
          </div>

          <Link
            to="/promo/free-install"
            className="mb-10 flex flex-col gap-5 rounded-2xl border border-primary/30 bg-primary/10 p-6 transition-colors hover:bg-primary/15 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Gift className="h-6 w-6" />
              </div>
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-widest text-primary">Limited Promotion</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-foreground">Buy hair extensions, get sew-in or wig installation free</h2>
                <p className="mt-2 max-w-2xl font-body text-sm text-muted-foreground">
                  Purchase eligible bundles or wigs from NEXTLOOK and book a vetted stylist installation at no extra cost.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 font-body text-sm font-semibold text-primary">
              View Promo <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          {hairSelection && (
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Button variant="outline" asChild><Link to="/tryon/live"><ArrowLeft className="h-4 w-4" />Back to Try-On</Link></Button>
              <Button variant="ghost" onClick={() => setSearchParams({})}>Browse all products</Button>
            </div>
          )}

          {filterQuery && !loading && (
            <div className="mb-6 flex items-center gap-2">
              <span className="text-sm text-muted-foreground font-body">
                Showing results for "<span className="font-semibold text-foreground">{filterQuery}</span>"
              </span>
              <Button variant="ghost" size="sm" onClick={() => setSearchParams({})}>
                Clear filter
              </Button>
            </div>
          )}

          <div id="hair-collection" className="scroll-mt-24 mb-7 flex items-end justify-between gap-4 border-b border-border pb-5">
            <div><p className="boutique-kicker text-xs font-semibold uppercase tracking-[0.2em]">Made for your next look</p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl text-foreground">{hairSelection ? "Your matching hair" : "Hair Extensions & Products"}</h2>
            </div>
            {!loading && <span className="text-sm text-muted-foreground">{filteredVendor.length} products</span>}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !hasProducts ? (
            <div className="text-center py-24">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-display font-bold text-foreground mb-2">{hairSelection ? "Your selected hair is not available yet" : "No products found"}</h2>
              <p className="text-muted-foreground font-body max-w-md mx-auto">
                {hairSelection ? "No available product matches this look and its selected options. Try another look or browse all products." : "We're stocking up! Products will appear here once they're added."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
              {filteredVendor.map((product, index) => {
                const effectivePrice = getEffectivePrice(product);
                const hasDeal = product.deals && product.deals.length > 0;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col bg-card rounded-2xl border border-border/70 overflow-hidden"
                  >
                    <div className="aspect-[4/5] bg-secondary/40 overflow-hidden relative">
                      {product.image_urls?.[0] ? (
                        <img src={product.image_urls[0]} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                      {hasDeal && (
                        <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {product.deals?.[0]?.deal_title}
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex flex-1 flex-col">
                      <h3 className="font-canva text-lg font-semibold text-foreground line-clamp-2">{product.title}</h3>
                      {product.vendor?.full_name && (
                        <p className="text-xs text-muted-foreground mt-0.5">by {product.vendor.full_name}</p>
                      )}
                      <p className="text-sm text-muted-foreground font-body mt-1 line-clamp-2">{product.description}</p>
                      <div className="flex flex-col gap-4 mt-auto pt-5">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-foreground font-body">
                            ${Number(effectivePrice).toFixed(2)}
                          </span>
                          {hasDeal && effectivePrice < product.price && (
                            <span className="text-sm text-muted-foreground line-through">${Number(product.price).toFixed(2)}</span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Button variant="outline" className="rounded-full" onClick={() => setSelectedVendorProduct(product)}>
                            <ShoppingCart className="w-4 h-4" /> Add
                          </Button>
                          <Button className="boutique-action rounded-full" onClick={() => setSelectedVendorProduct(product)}>
                            <Zap className="w-4 h-4" /> Buy Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <VendorProductDialog
        product={selectedVendorProduct}
        open={!!selectedVendorProduct}
        onOpenChange={(open) => { if (!open) setSelectedVendorProduct(null); }}
        preferredVariantId={selectedVendorProduct && hairSelection ? matchingHairVariant(selectedVendorProduct, hairSelection)?.id : undefined}
      />
      <Footer />
    </div>
  );
};

export default ExtensionsPage;
