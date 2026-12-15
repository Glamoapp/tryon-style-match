import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";

export default function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin, loading } = useAdminAccess();
  return (
    <>
      <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center" role="status">Verifying access...</div>
      ) : isAdmin ? children : (
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="pt-36 px-6 text-center">
            <h1 className="text-3xl font-display mb-3">Admin Only</h1>
            <p className="text-muted-foreground mb-6">The About page is private. Sign in with an admin account to view it.</p>
            <div className="flex justify-center gap-3">
              <Button asChild><Link to="/auth">Sign In as Admin</Link></Button>
              <Button asChild variant="outline"><Link to="/">Go Home</Link></Button>
            </div>
          </main>
        </div>
      )}
    </>
  );
}