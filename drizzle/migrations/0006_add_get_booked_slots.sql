CREATE OR REPLACE FUNCTION public.get_booked_slots(_provider_id uuid, _booking_date date)
RETURNS SETOF time without time zone
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.booking_time
  FROM public.bookings b
  WHERE b.provider_id = _provider_id
    AND b.booking_date = _booking_date
    AND b.status NOT IN ('rejected', 'cancelled')
$$;

REVOKE ALL ON FUNCTION public.get_booked_slots(uuid, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_booked_slots(uuid, date) TO anon, authenticated, service_role;