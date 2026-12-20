import Stripe from "https://esm.sh/stripe@14.21.0?target=denonext";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Marks bookings as paid after Stripe confirms the payment succeeded.
// The browser cannot do this itself: guests have no session, so their
// update is silently dropped and the stylist never sees the payment.
const BodySchema = z.object({
  paymentIntentId: z.string().regex(/^pi_[A-Za-z0-9]+$/).max(255),
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return json({ error: parsed.error.flatten().fieldErrors }, 400);
    }
    const { paymentIntentId } = parsed.data;

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded" || paymentIntent.amount_received <= 0) {
      return json({ error: "Payment has not completed", code: "not_paid" }, 409);
    }

    // The booking list was fixed when the payment was created.
    let bookingIds: string[] = [];
    try {
      const raw = JSON.parse(paymentIntent.metadata?.bookingIds || "[]");
      if (Array.isArray(raw)) {
        bookingIds = raw.filter((id): id is string => typeof id === "string" && UUID.test(id));
      }
    } catch {
      bookingIds = [];
    }

    if (bookingIds.length === 0) {
      return json({ success: true, updated: 0 });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data, error } = await supabase
      .from("bookings")
      .update({ payment_intent_id: paymentIntent.id })
      .in("id", bookingIds)
      .is("payment_intent_id", null)
      .not("status", "in", '("rejected","cancelled")')
      .select("id");

    if (error) {
      console.error("Failed to mark bookings paid:", error);
      return json({ error: "Failed to save payment" }, 500);
    }

    console.log("Marked bookings paid", data?.map((b) => b.id), "for", paymentIntent.id);
    return json({ success: true, updated: data?.length ?? 0 });
  } catch (error) {
    console.error("Error confirming booking payment:", error);
    return json({ error: "Could not confirm payment" }, 500);
  }
});
