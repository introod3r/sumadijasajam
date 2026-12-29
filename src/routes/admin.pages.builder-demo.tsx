import { createFileRoute } from "@tanstack/react-router";
import { VisualPageBuilder } from "@/components/admin/visual-builder/VisualPageBuilder";
import { SAMPLE_BUILDER_PAGE, AnyVisualBlock } from "@/lib/cms/visualBlocks";
import { loadVisualBuilderBlocks, saveVisualBuilderBlocks } from "@/lib/api/visualBuilder";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin/pages/builder-demo")({
  head: () => ({
    meta: [
      { title: "Visual Page Builder — Šumadija Sajam CMS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BuilderDemoRoute,
});

function BuilderDemoRoute() {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(SAMPLE_BUILDER_PAGE);
  const [dataSource, setDataSource] = useState<"supabase" | "local" | "default">("default");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadVisualBuilderBlocks()
      .then(({ blocks: loaded, source }) => {
        if (!active) return;
        setBlocks(loaded);
        setDataSource(source);
        setIsLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setIsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!isLoaded) {
    return (
      <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-background gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Učitavanje Visual Page Buildera...</p>
      </div>
    );
  }

  return (
    <VisualPageBuilder
      pageTitle="Visual Page Builder (Demo)"
      previewUrl="/test-builder"
      initialBlocks={blocks}
      dataSource={dataSource}
      onSave={async (savedBlocks) => {
        setBlocks(savedBlocks);
        const result = await saveVisualBuilderBlocks(savedBlocks);
        if (result.syncedToDb) setDataSource("supabase");
        return result;
      }}
    />
  );
}
