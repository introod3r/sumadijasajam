import { createFileRoute, Link } from "@tanstack/react-router";
import { SAMPLE_BUILDER_PAGE, AnyVisualBlock } from "@/lib/cms/visualBlocks";
import { VisualCanvasRenderer } from "@/components/admin/visual-builder/VisualCanvasRenderer";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Edit3, Sparkles } from "lucide-react";

export const Route = createFileRoute("/test-builder")({
  head: () => ({
    meta: [
      { title: "Elementor Visual Builder — Javni Pretprikaz" },
      { name: "description", content: "Test stranica kreirana pomoću vizuelnog Elementor page buildera." },
    ],
  }),
  component: TestBuilderPublicRoute,
});

function TestBuilderPublicRoute() {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(SAMPLE_BUILDER_PAGE);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("visual_builder_demo_page");
        if (saved) {
          setBlocks(JSON.parse(saved));
        }
      } catch (e) {
        console.error("Error loading builder blocks:", e);
      }
    }
  }, []);

  return (
    <div className="relative">
      {/* Floating Edit in Visual Builder Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Link
          to="/admin/pages/builder-demo"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-full shadow-2xl hover:bg-primary/90 text-xs font-bold transition-transform hover:scale-105 border border-white/20"
        >
          <Edit3 className="h-4 w-4 text-accent" />
          <span>Uredi u Visual Builderu</span>
        </Link>
      </div>

      {/* Render the blocks with 100% live preview mode */}
      <VisualCanvasRenderer
        blocks={blocks}
        selectedBlockId={null}
        onSelectBlock={() => {}}
        onMoveBlock={() => {}}
        onDuplicateBlock={() => {}}
        onDeleteBlock={() => {}}
        onAddBlockAtIndex={() => {}}
        isLivePreview={true}
      />
    </div>
  );
}
