import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminBar } from "@/components/layout/AdminBar";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { ThemeProvider } from "@/lib/theme/ThemeContext";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { SiteJsonLd } from "@/components/seo/JsonLd";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-display text-foreground">404</h1>
        <h2 className="text-h3 mt-4 text-foreground">Stranica nije pronađena</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Stranica koju tražite ne postoji ili je premeštena na novu lokaciju.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 shadow-sm"
          >
            Povratak na naslovnu stranu
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-h3 text-foreground">
          Stranica se nije uspešno učitala
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Došlo je do neočekivane greške. Možete osvežiti stranicu ili se vratiti na početnu.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 shadow-sm cursor-pointer"
          >
            Pokušaj ponovo
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Početna strana
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, maximum-scale=5.0" },
      { name: "theme-color", content: "#0C2A1E" },
      { name: "color-scheme", content: "light dark" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { title: "Šumadija sajam — Kragujevac" },
      {
        name: "description",
        content: "Sajamski i kongresni centar u Kragujevcu — manifestacije, kalendar događaja, izlagački prostor i hale.",
      },
      { property: "og:site_name", content: "Šumadija sajam" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "sr_RS" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { 
        rel: "stylesheet", 
        href: typeof appCss === "string" && !appCss.includes("?") && appCss.endsWith(".css") && !appCss.includes("assets/") 
          ? `${appCss}?direct` 
          : appCss 
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Urbanist:wght@500;600;700;800&family=Epilogue:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn" className="scroll-smooth antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
        <SiteJsonLd />
      </head>
      <body 
        className="min-h-screen bg-background font-sans text-foreground selection:bg-accent selection:text-accent-foreground"
        suppressHydrationWarning
      >
        {/* Accessible Skip Link for Keyboard/Screen Reader Navigation (a11y) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[999999] focus:bg-accent focus:text-accent-foreground focus:px-4 focus:py-2.5 focus:rounded-md focus:font-bold focus:shadow-2xl focus:outline-none"
        >
          Pređi na glavni sadržaj
        </a>
        
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isStandaloneBuilder = pathname === "/builder" || pathname.startsWith("/builder/");
  const hideSiteChrome = isAdminRoute || isStandaloneBuilder;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <div className="flex min-h-screen flex-col">
            {!hideSiteChrome && <AdminBar />}
            {!hideSiteChrome && <Header />}
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              <Outlet />
            </main>
            {!hideSiteChrome && <Footer />}
          </div>
          {!hideSiteChrome && <ScrollToTop />}
          <Toaster position="top-right" />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
