# Architecture rules

- Load the stylist discovery map through the shared callback-based Google Maps loader with the public browser key; never return the server connector key to clients, because it grants backend API access.

- Keep discovery search controls below the shared navigation and its mobile sheet inside the sized map area; surface Google Maps authorization errors instead of leaving a blank map.

- Keep try-on purchase selection and catalog matching in the shared hairProductMatching module so all hair purchase entry points use the same compatibility rules.
- Keep desktop and mobile navigation in the shared Navbar, with the existing drawer exposing all destinations, so navigation stays consistent across pages.
- Keep brand image placements and browser/native icons derived from the same refined logo; use a transparent derivative in navigation so menus do not show an image background.
- Keep the shop page as the home route and the former homepage on its own route, with booking entry points pointing at that former-homepage route, so the booking experience stays reachable after a home-screen swap.
- Keep checkout promo codes and their eligibility rules in the shared promotions module, and award referral rewards only through database functions, so every checkout path prices discounts the same way and customers cannot grant themselves rewards.
