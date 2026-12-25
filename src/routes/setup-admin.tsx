import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Logo } from "@/components/layout/Logo";

export const Route = createFileRoute("/setup-admin")({
  head: () => ({
    meta: [
      { title: "Setup Admin — Šumadija sajam" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SetupAdminPage,
});

function SetupAdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<any>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message || "Greška pri registraciji.");
    } else if (data.user) {
      setSuccess(true);
      setSessionInfo(data.user);
      toast.success("Nalog uspešno napravljen! Obavestite sistem inženjera.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-md bg-background rounded-xl shadow-lg border p-8 space-y-6">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>
        
        {success ? (
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-bold text-green-600">Uspešna registracija!</h1>
            <p className="text-muted-foreground text-sm">
              Tvoj nalog je kreiran u Supabase Auth bazi, ali još uvek nemaš pristup CMS panelu jer ti fali <b>editor</b> uloga u tabeli <code>user_roles</code>.
            </p>
            <div className="bg-muted p-4 rounded-md text-left text-xs font-mono overflow-auto">
              Tvoj sistemski UUID:<br />
              <span className="text-primary">{sessionInfo?.id}</span>
            </div>
            <p className="text-sm font-medium mt-4">
              Javi agentu da si završio ovaj korak kako bi ti dodelio dozvole preko MCP baze.
            </p>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold">Kreiranje prvog naloga</h1>
              <p className="text-muted-foreground text-sm">
                Unesi željeni email i lozinku za pristup CMS-u.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Lozinka</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground">Minimum 6 karaktera.</p>
              </div>

              <Button type="submit" className="w-full mt-4" disabled={loading}>
                {loading ? "Kreiranje..." : "Registruj nalog"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
