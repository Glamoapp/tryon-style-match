import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Check, MapPin, Search, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { filterStoreBrands, type NearbyStore } from "@/lib/storeDirectory";

type SearchRequest = { location: string; query: string; coordinates?: { latitude: number; longitude: number } };
export default function NearbyStorePicker({ selected, onSelect, onContinue, onSkip }: {
  selected: NearbyStore[]; onSelect: (stores: NearbyStore[]) => void; onContinue: () => void; onSkip: () => void;
}) {
  const [params, setParams] = useSearchParams();
  const location = params.get("storeLocation") ?? "";
  const query = params.get("storeQuery") ?? "";
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [coordinates, setCoordinates] = useState<SearchRequest["coordinates"]>();
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const [selectionMessage, setSelectionMessage] = useState("");
  const toggleStore = (store: NearbyStore) => {
    setSelectionMessage("");
    if (selected.some((item) => item.id === store.id)) {
      onSelect(selected.filter((item) => item.id !== store.id));
    } else if (selected.length < 5) {
      onSelect([...selected, store]);
    } else {
      setSelectionMessage("You can select up to 5 stores. Remove a store to choose another.");
    }
  };
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) { setUserId(data.session?.user.id ?? null); setAuthReady(true); } });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setUserId(session?.user.id ?? null); setAuthReady(true); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  const update = (key: string, value: string) => setParams((previous) => { const next = new URLSearchParams(previous); value ? next.set(key, value) : next.delete(key); return next; }, { replace: true });
  const results = useInfiniteQuery({
    queryKey: ["nearby-stores", userId, request],
    initialPageParam: undefined as string | undefined,
    enabled: !!userId && !!request,
    retry: false,
    staleTime: 5 * 60 * 1000,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.functions.invoke("search-nearby-stores", { body: { ...request, pageToken: pageParam } });
      if (error) {
        let message = "Could not load stores. Please try again.";
        if ("context" in error && error.context instanceof Response) {
          const details = await error.context.json().catch(() => null);
          message = details?.error ?? message;
        } else message = error.message;
        throw new Error(message);
      }
      return data as { stores: NearbyStore[]; nextPageToken: string | null };
    },
    getNextPageParam: (last, pages) => pages.length < 3 ? last.nextPageToken || undefined : undefined,
  });
  const stores = Array.from(new Map((results.data?.pages.flatMap((page) => page.stores) ?? []).map((store) => [store.id, store])).values());
  const search = (brand = query) => {
    if (!location.trim() && !coordinates) { setLocationMessage("Enter a city, ZIP, mall, or plaza, or use your location first."); return; }
    setLocationMessage("");
    setRequest({ location: location.trim(), query: brand.trim(), ...(!location.trim() && coordinates ? { coordinates } : {}) });
  };
  const useLocation = () => {
    if (!navigator.geolocation) { setLocationMessage("Location is unavailable. Type your city, ZIP, mall, or plaza instead."); return; }
    setLocating(true); setLocationMessage("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const next = { latitude: coords.latitude, longitude: coords.longitude };
      setCoordinates(next); update("storeLocation", ""); setLocating(false);
      if (userId) setRequest({ location: "", query: query.trim(), coordinates: next });
    }, (error) => { setLocating(false); setLocationMessage(error.code === 1 ? "Location permission was denied. Allow location in your browser settings, or type your city, ZIP, mall, or plaza." : "Your location could not be found. Try again or type your city, ZIP, mall, or plaza."); }, { timeout: 10000, maximumAge: 300000 });
  };
  return <section className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-8" aria-label="Store selection">
    <div className="text-center"><Store className="mx-auto mb-2 h-7 w-7 text-accent" /><h3 className="font-display text-2xl font-bold">Find your store</h3><p className="mt-2 text-sm">Choose up to 5 stores, then explore clothing styles.</p></div>
    <form className="space-y-3 rounded-xl border border-border bg-background p-4" onSubmit={(event) => { event.preventDefault(); search(); }}>
      <label className="block space-y-1 text-sm font-medium"><span>City, ZIP, mall, or plaza</span><Input value={location} onChange={(event) => { update("storeLocation", event.target.value); setCoordinates(undefined); }} placeholder="e.g. Miami or Aventura Mall" /></label>
      <Button type="button" variant="outline" className="w-full" disabled={locating} onClick={useLocation}><MapPin className="mr-2 h-4 w-4" />{locating ? "Finding your location…" : "Use my location"}</Button>
      {coordinates && <p role="status" className="text-xs">Using your current location</p>}
      <label className="block space-y-1 text-sm font-medium"><span>Store name (optional)</span><Input value={query} onChange={(event) => update("storeQuery", event.target.value)} placeholder="Type any store, or scroll below" /></label>
      <Button type="submit" variant="outline" className="w-full border-accent bg-secondary" disabled={!userId || results.isFetching}><Search className="mr-2 h-4 w-4" />Find nearby stores</Button>
      {locationMessage && <p role="alert" className="text-sm">{locationMessage}</p>}
      {authReady && !userId && <p className="text-sm"><Link to={`/auth?redirect=${encodeURIComponent(`/tryon?${params.toString()}`)}`} className="underline">Sign in</Link> to search real nearby locations. You can browse brands or skip this step without signing in.</p>}
      <p className="text-xs">Your search location is sent to Google Maps only when you request nearby stores.</p>
    </form>
    <div><h4 className="mb-2 font-semibold">Browse store brands</h4><div className="grid max-h-44 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-border bg-background p-3 sm:grid-cols-3" aria-label="Store brands" tabIndex={0}>
      {filterStoreBrands(query).map((brand) => <Button key={brand} variant="outline" aria-pressed={selected.some((store) => store.id === `brand:${brand}`)} className="h-auto min-h-10 justify-start whitespace-normal text-left text-xs" onClick={() => toggleStore({ id: `brand:${brand}`, name: brand, address: "Brand preference — nearby branch not verified", mapsUrl: "", kind: "brand" })}>{selected.some((store) => store.id === `brand:${brand}`) && <Check className="mr-1 h-3 w-3 shrink-0" />}{brand}</Button>)}
      {filterStoreBrands(query).length === 0 && <p className="col-span-full text-sm">Not listed? Search any store name above.</p>}
    </div><p className="mt-2 text-xs">Brand directory only — a brand is not necessarily near you.</p></div>
    {request && userId && <div aria-label="Nearby store results" className="space-y-2">
      <h4 className="font-semibold">{request.query || "Stores"} · {request.location || "near your location"}</h4>
      {results.isFetching && !results.data && <p role="status">Finding stores…</p>}
      {results.isError && <p role="alert">{results.error.message}</p>}
      {results.isSuccess && !stores.length && <p role="status">No stores found. Try another name, mall, or nearby city.</p>}
      <div className="max-h-64 space-y-2 overflow-y-auto" aria-label="Store locations" tabIndex={0}>{stores.map((store) => <button key={store.id} type="button" aria-pressed={selected.some((item) => item.id === store.id)} onClick={() => toggleStore(store)} className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <MapPin className="h-5 w-5 shrink-0 text-accent" /><span className="flex-1"><span className="block text-sm font-semibold">{store.name}</span><span className="block text-xs">{store.address}</span></span>{selected.some((item) => item.id === store.id) && <Check className="h-5 w-5 shrink-0" />}
      </button>)}</div>
      {results.hasNextPage && <Button variant="outline" className="w-full" disabled={results.isFetching} onClick={() => results.fetchNextPage()}>Load more stores</Button>}
      <p className="text-xs">Powered by Google Maps. Results may not include every store or mall tenant. Store selection does not confirm product inventory or a retail partnership.</p>
    </div>}
    <div className="rounded-lg border border-accent bg-secondary p-3 text-sm" aria-label="Selected stores"><p role="status">Selected stores: {selected.length} of 5</p>{selected.map((store) => <div key={store.id} className="mt-2 flex items-center gap-2"><span className="flex-1"><span className="block font-semibold">{store.name}</span><span className="block text-xs">{store.address}</span></span><Button variant="ghost" size="sm" aria-label={`Remove ${store.name}`} onClick={() => toggleStore(store)}>Remove</Button></div>)}</div>
    {selectionMessage && <p role="alert" className="text-sm">{selectionMessage}</p>}
    <div className="mt-auto space-y-2"><Button variant="outline" className="w-full border-accent bg-secondary" disabled={selected.length === 0 || selected.length > 5} onClick={onContinue}>Continue with selected stores</Button><Button variant="ghost" className="w-full" onClick={onSkip}>Skip store selection</Button></div>
  </section>;
}
