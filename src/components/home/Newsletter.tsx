import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Section, Container } from "@/components/layout/Section";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="bg-primary py-14 text-primary-foreground md:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="min-w-0">
            <p className="label-caps text-gold">Budite u toku</p>
            <h2 className="text-h2 mt-3">Prijavite se na newsletter</h2>
            <p className="measure mt-4 text-body-lg text-primary-foreground/70">
              Primajte najave manifestacija, otvorene pozive za izlagače i važna saopštenja direktno
              na e-mail.
            </p>
          </div>

          <div className="min-w-0">
            {submitted ? (
              <div className="flex items-center gap-3 border border-primary-line bg-primary-soft/20 px-6 py-5">
                <Check className="h-5 w-5 shrink-0 text-gold" aria-hidden />
                <p className="text-sm font-medium">Hvala na prijavi. Proverite e-mail poštansko sanduče.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  E-mail adresa
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Vaša e-mail adresa"
                  className="flex-1 border border-primary-line bg-primary/50 px-5 py-4 text-sm text-primary-foreground placeholder:text-primary-foreground/40 focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-accent px-6 py-4 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
                >
                  Prijavite se
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                </button>
              </form>
            )}
            <p className="mt-3 text-xs text-primary-foreground/50">
              Prijavom prihvatate da vam Šumadija sajam šalje obaveštenja. Možete se odjaviti u
              bilo kom trenutku.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
