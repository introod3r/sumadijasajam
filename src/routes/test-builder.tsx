import { createFileRoute, Link } from "@tanstack/react-router";
import { SAMPLE_BUILDER_PAGE, AnyVisualBlock } from "@/lib/cms/visualBlocks";
import { loadVisualBuilderBlocks } from "@/lib/api/visualBuilder";
import { VisualCanvasRenderer } from "@/components/admin/visual-builder/VisualCanvasRenderer";
import { useState, useEffect } from "react";
import { Edit3 } from "lucide-react";

export const Route = createFileRoute("/test-builder")({
  head: () => ({
    meta: [
      { title: "Visual Page Builder — Javni Pretprikaz | Šumadija sajam" },
      {
        name: "description",
        content: "Javni prikaz stranice kreirane u Visual Page Builderu Šumadija sajma.",
      },
    ],
  }),
  component: TestBuilderPublicRoute,
});

function TestBuilderPublicRoute() {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(SAMPLE_BUILDER_PAGE);

  useEffect(() => {
    let active = true;
    loadVisualBuilderBlocks().then(({ blocks: loaded }) => {
      if (active) setBlocks(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative">
      {/* Floating Edit in Visual Builder Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <a
          href="/builder/demo"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-full shadow-2xl hover:bg-primary/90 text-xs font-bold transition-transform hover:scale-105 border border-white/20"
        >
          <Edit3 className="h-4 w-4 text-accent" />
          <span>Uredi u Visual Builderu</span>
        </a>
      </div>

      {/* Render the blocks in full live preview mode */}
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
