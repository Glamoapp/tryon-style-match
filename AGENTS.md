# Architecture rules

- Gate About with a server-verified user and the RLS-protected user_roles table; reuse the access hook for its links, lazy-load the page after authorization, and exclude it from public indexing so visitors cannot open it through navigation or a direct URL.

- Keep hair-boutique editorial styles scoped to ExtensionsPage with semantic CSS variables; reuse existing product actions and imagery so visual changes do not alter catalog or checkout behavior.

- Scope the beauty palette and editorial headings, form surfaces, and button treatments through pageTheme and root semantic CSS tokens, including portalled UI; preserve original tokens and styles on home, mirror, and try-on routes so shared controls cannot recolor those experiences.

- Load the stylist discovery map through the shared callback-based Google Maps loader with the public browser key; never return the server connector key to clients, because it grants backend API access.

- Keep discovery search controls below the shared navigation and its mobile sheet inside the sized map area; surface Google Maps authorization errors instead of leaving a blank map.

- Keep try-on purchase selection and catalog matching in the shared hairProductMatching module so all hair purchase entry points use the same compatibility rules.
- Keep desktop and mobile navigation in the shared Navbar, with the existing drawer exposing all destinations, so navigation stays consistent across pages.
- Keep brand image placements and browser/native icons derived from the same refined logo; use a transparent derivative in navigation so menus do not show an image background.
- Keep the shop page as the home route and the former homepage on its own route; send the home page's booking entry points directly to the stylist list so clients can choose a stylist without another welcome page.
- Keep checkout promo codes and their eligibility rules in the shared promotions module, and award referral rewards only through database functions; redeem hosted-checkout rewards only after server-verified payment with a session-idempotent database function, so customers cannot grant themselves rewards or lose one by abandoning payment.
- Keep appointment-time rules in the shared bookingSlots module and booked-times hook, fed by a database function that returns only taken times, so every booking entry point blocks taken times without exposing other clients' bookings.
- Mark bookings paid only in the confirm-booking-payment function, which verifies the payment with Stripe and reads the booking list fixed on the payment; never write payment references from the browser, because guests have no session and the write is silently dropped.
- Keep retail store discovery in the shared store picker and authenticated Places API (New) function; request bounded, cached searches only after a shopper action and keep brand suggestions distinct from verified store locations, because a directory is not proof of nearby inventory or a retail partnership.
