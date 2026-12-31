import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const inputSchema = z.object({
  location: z.string().trim().max(180).default(""),
  query: z.string().trim().max(100).default(""),
  coordinates: z.object({ latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) }).optional(),
  pageToken: z.string().max(2048).optional(),
}).refine((v) => v.coordinates || v.location.length >= 2, "Enter a location or use your current location");
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return reply({ error: "Sign in to find nearby stores" }, 401);
    const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return reply({ error: "Sign in to find nearby stores" }, 401);
    const parsed = inputSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return reply({ error: "Check your search", details: parsed.error.flatten() }, 400);
    const { location, query, coordinates, pageToken } = parsed.data;
    const key = Deno.env.get("GOOGLE_MAPS_API_KEY");
    const gatewayKey = Deno.env.get("LOVABLE_API_KEY");
    if (!key || !gatewayKey) return reply({ error: "Nearby store search is not configured yet" }, 503);
    const response = await fetch("https://connector-gateway.lovable.dev/google_maps/places/v1/places:searchText", {
      method: "POST",
      headers: { Authorization: `Bearer ${gatewayKey}`, "X-Connection-Api-Key": key, "Content-Type": "application/json", "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.googleMapsUri,nextPageToken" },
      body: JSON.stringify({
        textQuery: `${query || "shopping stores"}${location ? ` in ${location}` : " near me"}`,
        pageSize: 20,
        ...(coordinates ? { locationBias: { circle: { center: coordinates, radius: 16000 } } } : {}),
        ...(pageToken ? { pageToken } : {}),
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      console.error(`Store search failed [${response.status}]: ${details}`);
      let message = "Google Maps could not complete this search. Please try a different location.";
      if (response.status === 403) {
        let reason: string | undefined;
        try { reason = JSON.parse(details)?.error?.details?.find((d: { reason?: string }) => d.reason)?.reason; } catch { /* provider may return text */ }
        message = reason === "API_KEY_HTTP_REFERRER_BLOCKED"
          ? "Google Maps server key is referrer-restricted. In Google Cloud Console, set the server key’s application restrictions to None or IP addresses."
          : reason === "API_KEY_SERVICE_BLOCKED"
          ? "Google Maps server key does not allow Places API (New). Add it to the server key’s allowed APIs in Google Cloud Console."
          : "Google Maps denied store search. Check the server key’s restrictions in Google Cloud Console.";
      }
      return reply({ error: message, status: response.status, details }, response.status);
    }
    const data = await response.json();
    return reply({ stores: (data.places ?? []).map((place: { id: string; displayName?: { text?: string }; formattedAddress?: string; googleMapsUri?: string }) => ({
      id: place.id, name: place.displayName?.text || "Store", address: place.formattedAddress || "", mapsUrl: place.googleMapsUri || "",
    })), nextPageToken: data.nextPageToken || null });
  } catch (error) {
    console.error("Store search failed", error instanceof Error ? error.message : "Unknown error");
    return reply({ error: "Store search is temporarily unavailable. Please try again." }, 500);
  }
});
