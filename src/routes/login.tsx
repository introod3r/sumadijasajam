import { useState } from "react";
import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Logo } from "@/components/layout/Logo";
import { loginAdmin, getAdminSession, clearAdminSession } from "@/lib/auth/adminAuth";
import { supabase } from "@/integrations/supabase/client";
import venueExterior from "@/assets/hero-venue.jpg";
import { Shield, Clock } from "lucide-react";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    // Only redirect to /admin if BOTH local inactivity session and real Supabase Auth session are valid
    if (typeof window !== "undefined") {
      const session = getAdminSession();
      const { data } = await supabase.auth.getSession();
      if (session && data.session) {
        throw redirect({ to: "/admin" });
      }
      if (session && !data.session) {
        clearAdminSession();
      }
    }
  },
  head: () => ({
    meta: [
      { title: "Prijava — Šumadija sajam CMS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { user, error } = await loginAdmin(email, password);

    setLoading(false);

    if (error || !user) {
      toast.error(error?.message || "Neuspešna prijava. Proverite podatke.");
    } else {
      toast.success("Uspešno ste prijavljeni kao Administrator!", {
        description: "Sesija traje 20 minuta neaktivnosti. Na vrhu sajta biće vam dostupan Admin Toolbar.",
      });
      navigate({ to: "/admin" });
    }
  };

  return (
    <div className="relative min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col justify-center px-8 lg:px-20 bg-background relative z-10 py-12">
        <div className="mb-8">
          <Logo />
        </div>
        
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-display font-semibold tracking-tight">Prijava na CMS</h1>
              <Shield className="h-6 w-6 text-accent" />
            </div>
            <p className="text-muted-foreground text-sm">
              Unesite pristupne podatke za administraciju sadržaja i stranica.
            </p>
          </div>

          <div className="rounded-xl bg-accent/10 border border-accent/20 p-3.5 text-xs text-muted-foreground flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-foreground">Bezbednosna sesija: 20 minuta</p>
              <p className="text-[11px] leading-relaxed">
                Sesija se automatski prekida nakon 20 minuta neaktivnosti.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email adresa</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@sumadijasajam.rs"
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Lozinka</Label>
              </div>
              <Input 
                id="password" 
                type="password" 
                autoComplete="current-password"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full mt-4" disabled={loading}>
              {loading ? "Prijavljivanje..." : "Prijavi se na CMS"}
            </Button>
          </form>
        </div>
      </div>

      <div className="hidden lg:block relative bg-muted h-full w-full">
        <img 
          src={venueExterior} 
          alt="Šumadija sajam" 
          className="absolute inset-0 object-cover w-full h-full opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent backdrop-blur-[2px]" />
        
        <div className="absolute bottom-12 left-12 right-12">
          <blockquote className="space-y-2 text-white drop-shadow-md">
            <p className="text-lg font-medium leading-relaxed">
              &ldquo;Šumadija sajam — Centralno mesto susreta privrede, kulture i edukacije.&rdquo;
            </p>
          </blockquote>
        </div>
      </div>
    </div>
  );
}
