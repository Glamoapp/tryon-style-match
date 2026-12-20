import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Scissors, Sparkles, Search, ShoppingBag, Star, CalendarDays, UserCog, LogOut, LogIn, User, Store, Info, Monitor, BookOpen, Gift, LayoutGrid, Images } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/CartDrawer";
import MessageNotification from "@/components/MessageNotification";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logoImg from "@/assets/logo-menu.png";
import { useAdminAccess } from "@/hooks/useAdminAccess";

const navLinks = [
  { label: "Shop NEXTLOOK", href: "/", icon: LayoutGrid },
  { label: "Services", href: "/discover", icon: Scissors },
  { label: "Gallery", href: "/gallery", icon: Images },
  { label: "Virtual Try-On", href: "/tryon", icon: Sparkles },
  { label: "NextLook Smart Mirror", href: "/mirror", icon: Monitor },
  { label: "Find Stylists", href: "/stylists", icon: Search },
  { label: "Shop Extensions", href: "/extensions", icon: ShoppingBag },
  { label: "Black Friday Deals", href: "/deals", icon: Gift },
  { label: "Free Install Promo", href: "/promo/free-install", icon: Gift },
  { label: "GlowUp Monday", href: "/glowup-monday", icon: Star },
  { label: "Blog", href: "/blog", icon: BookOpen },
  { label: "My Bookings", href: "/dashboard", icon: CalendarDays },
  { label: "Stylist Bookings", href: "/provider/dashboard", icon: UserCog },
  { label: "For Vendors", href: "/vendor/login", icon: Store },
  { label: "About", href: "/about", icon: Info },
];

const desktopLinks = [
  { label: "Home", href: "/" },
  { label: "Book a Stylist", href: "/discover" },
  { label: "Gallery", href: "/gallery" },
  { label: "Hair", href: "/extensions" },
  { label: "Mirrors", href: "/mirror/preorder" },
  { label: "Virtual Try-On", href: "/tryon" },
  { label: "Deals", href: "/deals" },
  { label: "Rewards", href: "/glowup-monday" },
  { label: "Blog", href: "/blog" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { isAdmin } = useAdminAccess();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    toast.success("Signed out successfully");
    navigate("/");
  };

  const renderLink = (link: typeof navLinks[0], onClick?: () => void) => {
    const isRoute = link.href.startsWith("/") && !link.href.startsWith("/#");
    const className = "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium font-body text-foreground hover:bg-primary/5 hover:text-primary transition-colors";

    const content = (
      <>
        <link.icon className="w-5 h-5 text-primary/70" />
        <span>{link.label}</span>
      </>
    );

    return isRoute ? (
      <Link key={link.label} to={link.href} className={className} onClick={onClick}>
        {content}
      </Link>
    ) : (
      <a key={link.label} href={link.href} className={className} onClick={onClick}>
        {content}
      </a>
    );
  };

  return (
    <>
      <nav aria-label="Main navigation" className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50 lg:bg-desktop-nav lg:text-desktop-nav-foreground lg:border-desktop-nav">
        <div className="hidden lg:flex mx-auto max-w-6xl h-14 items-center justify-between gap-3 px-6">
          <Link to="/" aria-label="NEXTLOOK home" className="shrink-0">
            <img src={logoImg} alt="NEXTLOOK" className="h-7 w-auto object-contain invert" />
          </Link>
          {desktopLinks.map((link) => (
            <Button key={link.href} asChild variant="ghost" size="sm" className="h-14 rounded-none px-2 text-xs font-body font-normal text-desktop-nav-foreground/85 hover:bg-transparent hover:text-desktop-nav-foreground">
              <Link to={link.href} aria-current={pathname === link.href ? "page" : undefined}>
                {link.label}
              </Link>
            </Button>
          ))}
          <Button variant="ghost" size="sm" className="h-14 rounded-none px-2 text-xs font-body font-normal text-desktop-nav-foreground/85 hover:bg-transparent hover:text-desktop-nav-foreground" onClick={() => setIsOpen(true)} aria-label="Open all menu links">
            More
          </Button>
          <Button asChild variant="ghost" size="icon" className="shrink-0 text-desktop-nav-foreground/85 hover:bg-transparent hover:text-desktop-nav-foreground">
            <Link to="/discover" aria-label="Search stylists" title="Search stylists"><Search /></Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="shrink-0 text-desktop-nav-foreground/85 hover:bg-transparent hover:text-desktop-nav-foreground">
            <Link to={user ? "/dashboard" : "/auth"} aria-label={user ? "My account" : "Sign in"} title={user ? "My account" : "Sign in"}><User /></Link>
          </Button>
          <CartDrawer triggerClassName="text-desktop-nav-foreground/85 hover:bg-transparent hover:text-desktop-nav-foreground" />
        </div>
        <div className="container mx-auto px-6 h-20 flex lg:hidden items-center justify-between relative">
          {/* Left: hamburger */}
          <div className="flex items-center">
            <Button variant="ghost" size="icon"
              className="text-foreground hover:text-primary transition-colors p-1"
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </Button>
          </div>

          {/* Center: logo + slogan */}
          <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center leading-none">
            <img src={logoImg} alt="NEXTLOOK" className="h-12 w-20 object-contain" />
            <span className="text-[10px] sm:text-xs font-body font-bold uppercase tracking-[0.25em] text-purple-900 mt-0.5">
              Beauty On demand
            </span>
          </Link>

          {/* Right: actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <MessageNotification />
            <CartDrawer />
            <Link to="/discover" className="hidden sm:block">
              <Button variant="hero" size="sm">Book Now</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Side drawer menu */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="w-72 sm:w-80 p-0 bg-background border-r border-border">
          <SheetHeader className="p-6 pb-4 border-b border-border">
            <SheetTitle className="flex items-center gap-2">
              <img src={logoImg} alt="NEXTLOOK" className="w-7 h-7 object-contain" />
              <span className="font-logo text-2xl tracking-[0.04em] text-foreground">NEXTLOOK</span>
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-col p-4 gap-1">
            {navLinks.filter((link) => link.href !== "/about" || isAdmin).map((link) => renderLink(link, () => setIsOpen(false)))}
          </div>

          <div className="mt-auto p-4 border-t border-border space-y-2">
            {user ? (
              <Button variant="outline" className="w-full justify-start gap-3" onClick={handleLogout}>
                <LogOut className="w-5 h-5 text-destructive" />
                <span className="font-body text-sm">Sign Out</span>
              </Button>
            ) : (
              <Link to="/auth" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full justify-start gap-3">
                  <LogIn className="w-5 h-5 text-primary" />
                  <span className="font-body text-sm">Sign In</span>
                </Button>
              </Link>
            )}
            <Link to="/discover" onClick={() => setIsOpen(false)}>
              <Button variant="hero" className="w-full" size="lg">
                <Scissors className="w-4 h-4 mr-2" /> Book Now
              </Button>
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default Navbar;
