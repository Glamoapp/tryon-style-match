import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

export const BOOKED_TIMES_KEY = "booked-times";

interface BookedTimes {
  /** Times nobody can pick. */
  booked: string[];
  /** The signed-in customer's own unpaid booking for this service: they may pick it again to finish paying. */
  resumable: string[];
}

const EMPTY: BookedTimes = { booked: [], resumable: [] };

/** Which times a stylist already has taken on a date. */
export function useBookedTimes(providerId?: string, date?: Date, serviceId?: string) {
  const bookingDate = date ? format(date, "yyyy-MM-dd") : null;

  const query = useQuery({
    queryKey: [BOOKED_TIMES_KEY, providerId, bookingDate, serviceId],
    enabled: Boolean(providerId && bookingDate),
    staleTime: 0,
    queryFn: async (): Promise<BookedTimes> => {
      const { data, error } = await supabase.rpc("get_booked_slots", {
        _provider_id: providerId!,
        _booking_date: bookingDate!,
      });
      if (error) throw error;
      const taken = ((data ?? []) as string[]).map(String);

      let resumable: string[] = [];
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user && serviceId) {
        const { data: own } = await supabase
          .from("bookings")
          .select("booking_time")
          .eq("provider_id", providerId!)
          .eq("booking_date", bookingDate!)
          .eq("customer_id", session.user.id)
          .eq("service_id", serviceId)
          .eq("status", "pending")
          .is("payment_intent_id", null);
        resumable = (own ?? []).map((b) => String(b.booking_time));
      }

      return { booked: taken.filter((t) => !resumable.includes(t)), resumable };
    },
  });

  return { ...(query.data ?? EMPTY), loading: query.isFetching };
}
