import { createFileRoute } from "@tanstack/react-router";
import { VisualPageBuilder } from "@/components/admin/visual-builder/VisualPageBuilder";
import { SAMPLE_BUILDER_PAGE, AnyVisualBlock } from "@/lib/cms/visualBlocks";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/admin/pages/builder-demo")({
  head: () => ({
    meta: [
      { title: "Elementor Visual Builder Demo — Šumadija Sajam CMS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BuilderDemoRoute,
});

function BuilderDemoRoute() {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(SAMPLE_BUILDER_PAGE);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("visual_builder_demo_page");
        if (saved) {
          setBlocks(JSON.parse(saved));
        }
      } catch (e) {
        console.error("Error loading saved builder blocks:", e);
      }
    }
  }, []);

  return (
    <VisualPageBuilder
      pageTitle="Test Stranica (Elementor Visual Builder)"
      initialBlocks={blocks}
      onSave={(savedBlocks) => {
        setBlocks(savedBlocks);
        if (typeof window !== "undefined") {
          localStorage.setItem("visual_builder_demo_page", JSON.stringify(savedBlocks));
        }
      }}
    />
  );
}
