import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import AdminOnly from "@/components/AdminOnly";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useCartSync } from "@/hooks/useCartSync";
import { useReferralClaim } from "@/hooks/useReferralClaim";
import { pageTheme } from "@/lib/pageTheme";
import { AnimatePresence } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import Index from "./pages/Index.tsx";
import StylistsPage from "./pages/StylistsPage.tsx";
import StylistDiscoveryPage from "./pages/StylistDiscoveryPage.tsx";
import StylistProfilePage from "./pages/StylistProfilePage.tsx";
import TryOnPage from "./pages/TryOnPage.tsx";
import LiveTryOnPage from "./pages/LiveTryOnPage.tsx";
import ExtensionsPage from "./pages/ExtensionsPage.tsx";
import ProductPage from "./pages/ProductPage.tsx";
import CheckoutPage from "./pages/CheckoutPage.tsx";
import BookingTrackerPage from "./pages/BookingTrackerPage.tsx";
import ProviderSignup from "./pages/ProviderSignup.tsx";
import ProviderLogin from "./pages/ProviderLogin.tsx";
import ProviderOnboarding from "./pages/ProviderOnboarding.tsx";
import ProviderDashboard from "./pages/ProviderDashboard.tsx";
import CustomerAuth from "./pages/CustomerAuth.tsx";
import MessagesPage from "./pages/MessagesPage.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import CustomerDashboard from "./pages/CustomerDashboard.tsx";
import GlowUpMondayPage from "./pages/GlowUpMondayPage.tsx";
import HandbookPage from "./pages/HandbookPage.tsx";
import TermsPage from "./pages/TermsPage.tsx";
import VendorSignup from "./pages/VendorSignup.tsx";
import VendorLogin from "./pages/VendorLogin.tsx";
import VendorDashboard from "./pages/VendorDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.tsx";
import MirrorPage from "./pages/MirrorPage.tsx";
import MirrorPreorderPage from "./pages/MirrorPreorderPage.tsx";
import MirrorCheckoutPage from "./pages/MirrorCheckoutPage.tsx";
import ShopPage from "./pages/ShopPage.tsx";
import GalleryPage from "./pages/GalleryPage.tsx";

import MaintenancePage from "./pages/MaintenancePage.tsx";
import MaintenanceDetailPage from "./pages/MaintenanceDetailPage.tsx";
import JoinStylistPage from "./pages/JoinStylistPage.tsx";
import QuickStylistSignup from "./pages/QuickStylistSignup.tsx";
import BlogPage from "./pages/BlogPage.tsx";
import BlogPostPage from "./pages/BlogPostPage.tsx";
import FreeInstallPromoPage from "./pages/FreeInstallPromoPage.tsx";
import AdminBeautyVideoPage from "./pages/AdminBeautyVideoPage.tsx";
import StylistLandingPage from "./pages/StylistLandingPage.tsx";
import StylistInvitePage from "./pages/StylistInvitePage.tsx";
import DealsPage from "./pages/DealsPage.tsx";

const queryClient = new QueryClient();
const AboutPage = lazy(() => import("./pages/AboutPage.tsx"));

const AppContent = () => {
  useCartSync();
  useReferralClaim();
  const location = useLocation();
  return (
    <div data-app-theme={pageTheme(location.pathname)}>
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><ShopPage /></PageTransition>} />
        <Route path="/deals" element={<PageTransition><DealsPage /></PageTransition>} />
        <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
        <Route path="/home" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/stylists" element={<PageTransition><StylistsPage /></PageTransition>} />
        <Route path="/discover" element={<PageTransition><StylistDiscoveryPage /></PageTransition>} />
        <Route path="/stylist/:id" element={<PageTransition><StylistProfilePage /></PageTransition>} />
        <Route path="/tryon" element={<PageTransition><TryOnPage /></PageTransition>} />
        <Route path="/tryon/live" element={<PageTransition><LiveTryOnPage /></PageTransition>} />
        <Route path="/extensions" element={<PageTransition><ExtensionsPage /></PageTransition>} />
        <Route path="/product/:handle" element={<PageTransition><ProductPage /></PageTransition>} />
        <Route path="/checkout" element={<PageTransition><CheckoutPage /></PageTransition>} />
        <Route path="/booking-tracker" element={<PageTransition><BookingTrackerPage /></PageTransition>} />
        <Route path="/provider/signup" element={<PageTransition><ProviderSignup /></PageTransition>} />
        <Route path="/provider/login" element={<PageTransition><ProviderLogin /></PageTransition>} />
        <Route path="/provider/onboarding" element={<PageTransition><ProviderOnboarding /></PageTransition>} />
        <Route path="/provider/dashboard" element={<PageTransition><ProviderDashboard /></PageTransition>} />
        <Route path="/auth" element={<PageTransition><CustomerAuth /></PageTransition>} />
        <Route path="/messages" element={<PageTransition><MessagesPage /></PageTransition>} />
        <Route path="/admin" element={<PageTransition><AdminDashboard /></PageTransition>} />
        <Route path="/dashboard" element={<PageTransition><CustomerDashboard /></PageTransition>} />
        <Route path="/glowup-monday" element={<PageTransition><GlowUpMondayPage /></PageTransition>} />
        <Route path="/handbook" element={<PageTransition><HandbookPage /></PageTransition>} />
        <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
        <Route path="/vendor/signup" element={<PageTransition><VendorSignup /></PageTransition>} />
        <Route path="/vendor/login" element={<PageTransition><VendorLogin /></PageTransition>} />
        <Route path="/vendor/dashboard" element={<PageTransition><VendorDashboard /></PageTransition>} />
        <Route path="/about" element={<PageTransition><AdminOnly><Suspense fallback={<div role="status">Loading page...</div>}><AboutPage /></Suspense></AdminOnly></PageTransition>} />
        <Route path="/reset-password" element={<PageTransition><ResetPasswordPage /></PageTransition>} />
        <Route path="/mirror" element={<PageTransition><MirrorPage /></PageTransition>} />
        <Route path="/mirror/preorder" element={<PageTransition><MirrorPreorderPage /></PageTransition>} />
        <Route path="/mirror/checkout" element={<PageTransition><MirrorCheckoutPage /></PageTransition>} />
        <Route path="/shop" element={<Navigate to="/" replace />} />

        <Route path="/maintenance" element={<PageTransition><MaintenancePage /></PageTransition>} />
        <Route path="/maintenance/:slug" element={<PageTransition><MaintenanceDetailPage /></PageTransition>} />
        <Route path="/join-stylist" element={<PageTransition><JoinStylistPage /></PageTransition>} />
        <Route path="/join-stylist/signup" element={<PageTransition><QuickStylistSignup /></PageTransition>} />
        <Route path="/blog" element={<PageTransition><BlogPage /></PageTransition>} />
        <Route path="/blog/:slug" element={<PageTransition><BlogPostPage /></PageTransition>} />
        <Route path="/promo/free-install" element={<PageTransition><FreeInstallPromoPage /></PageTransition>} />
        <Route path="/admin/beauty-video" element={<PageTransition><AdminBeautyVideoPage /></PageTransition>} />
        <Route path="/stylist" element={<PageTransition><StylistLandingPage /></PageTransition>} />
        <Route path="/stylist/invite" element={<PageTransition><StylistInvitePage /></PageTransition>} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
