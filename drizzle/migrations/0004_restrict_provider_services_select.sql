DROP POLICY IF EXISTS "Anyone can read services" ON public.provider_services;
DROP POLICY IF EXISTS "Public can view provider services" ON public.provider_services;

CREATE POLICY "Anyone can read active services"
ON public.provider_services
FOR SELECT
TO anon, authenticated
USING (is_active = true AND deleted_at IS NULL);

CREATE POLICY "Owners admins and booked customers can read services"
ON public.provider_services
FOR SELECT
TO authenticated
USING (
  auth.uid() = provider_id
  OR private.is_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.service_id = provider_services.id
      AND b.customer_id = auth.uid()
  )
);