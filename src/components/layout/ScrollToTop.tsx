import { useState, useEffect, useCallback } from "react";
import { ArrowUp } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const router = useRouterState();
  const pathname = router.location.pathname;

  // Don't render inside admin CMS backoffice
  const isAdmin = pathname.startsWith("/admin");

  const handleScroll = useCallback(() => {
    if (typeof window === "undefined") return;

    const currentScrollY = window.scrollY;
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Show after scrolling past 350px
    if (currentScrollY > 350) {
      setVisible(true);
    } else {
      setVisible(false);
    }

    // Calculate scroll progress percentage (0 - 100)
    if (totalHeight > 0) {
      const scrollPercent = Math.min(100, Math.max(0, (currentScrollY / totalHeight) * 100));
      setProgress(scrollPercent);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) return;

    // Passive listener for 60/120fps scroll performance
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [handleScroll, isAdmin]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (isAdmin || !visible) return null;

  // SVG circular progress calculations
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div
      className="fixed z-40 right-4 sm:right-6 md:right-8 transition-all duration-300 animate-in fade-in zoom-in-75"
      style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Povratak na vrh stranice"
        title="Povratak na vrh"
        className={cn(
          "relative grid h-12 w-12 place-items-center rounded-full bg-primary/95 text-primary-foreground shadow-xl backdrop-blur-md transition-all",
          "border border-primary-line hover:bg-primary hover:scale-110 active:scale-95",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
          "group"
        )}
      >
        {/* Circular Progress SVG Track & Indicator */}
        <svg
          className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none p-0.5"
          viewBox="0 0 44 44"
          aria-hidden="true"
        >
          {/* Background Track */}
          <circle
            cx="22"
            cy="22"
            r={radius}
            className="stroke-white/15"
            strokeWidth="2.5"
            fill="transparent"
          />
          {/* Active Progress Ring */}
          <circle
            cx="22"
            cy="22"
            r={radius}
            className="stroke-accent transition-[stroke-dashoffset] duration-150"
            strokeWidth="2.5"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Arrow Icon */}
        <ArrowUp className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
      </button>
    </div>
  );
}
