import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VisualPageBuilder } from "@/components/admin/visual-builder/VisualPageBuilder";
import {
  AnyVisualBlock,
  SAMPLE_BUILDER_PAGE,
  isVisualBlocksArray,
  legacyBlocksToVisualBlocks,
} from "@/lib/cms/visualBlocks";
import { loadVisualBuilderBlocks, saveVisualBuilderBlocks } from "@/lib/api/visualBuilder";
import {
  getPageById,
  getPageBySlug,
  getPagePublicUrl,
  updatePageTranslation,
  PageWithTranslation,
} from "@/lib/api/pages";
import { clearAdminSession, getAdminSession } from "@/lib/auth/adminAuth";
import { supabase } from "@/integrations/supabase/client";
import { saveRevision } from "@/lib/api/revisions";
import { logAuditEvent } from "@/lib/api/audit";

type PageStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

export const Route = createFileRoute("/builder/$id")({
  beforeLoad: async () => {
    if (typeof window !== "undefined") {
      const adminSession = getAdminSession();
      const { data } = await supabase.auth.getSession();
      if (!adminSession || !data.session) {
        clearAdminSession();
        throw redirect({ to: "/login" });
      }
    }
  },
  head: ({ params }) => ({
    meta: [
      {
        title:
          params.id === "demo"
            ? "Visual Builder (Demo) — Šumadija sajam CMS"
            : "Visual Builder — Šumadija sajam CMS",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StandaloneVisualBuilderRoute,
});

function StandaloneVisualBuilderRoute() {
  const { id } = Route.useParams();
  const isDemo = id === "demo";

  const [isLoaded, setIsLoaded] = useState(false);
  const [notFoundError, setNotFoundError] = useState(false);
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(SAMPLE_BUILDER_PAGE);
  const [dataSource, setDataSource] = useState<"supabase" | "local" | "default">("default");
  const [page, setPage] = useState<PageWithTranslation | null>(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<PageStatus>("DRAFT");
  const [convertedFromLegacy, setConvertedFromLegacy] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoaded(false);
    setNotFoundError(false);

    if (isDemo) {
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
    } else {
      (async () => {
        try {
          let loadedPage = await getPageById(id, "sr-Latn");
          if (!loadedPage) {
            loadedPage = await getPageBySlug(id, "sr-Latn");
          }
          if (!active) return;
          if (!loadedPage) {
            setNotFoundError(true);
            setIsLoaded(true);
            return;
          }

          const tr = loadedPage.translation;
          const pageTitle = tr?.title || loadedPage.slug;
          const pageDesc = tr?.seo_metadata?.description || "";
          const rawBlocks = tr?.blocks || [];
          const alreadyVisual = isVisualBlocksArray(rawBlocks);
          const visualBlocks = alreadyVisual
            ? rawBlocks
            : legacyBlocksToVisualBlocks(rawBlocks, pageTitle, pageDesc);

          setPage(loadedPage);
          setTitle(pageTitle);
          setStatus((tr?.status || "DRAFT") as PageStatus);
          setBlocks(visualBlocks);
          setDataSource("supabase");
          setConvertedFromLegacy(!alreadyVisual && rawBlocks.length > 0);
          setIsLoaded(true);

          if (typeof document !== "undefined") {
            document.title = `Visual Builder: ${pageTitle} — Šumadija sajam`;
          }
        } catch (err) {
          console.error("Error loading page in Visual Builder:", err);
          if (!active) return;
          setNotFoundError(true);
          setIsLoaded(true);
        }
      })();
    }

    return () => {
      active = false;
    };
  }, [id, isDemo]);

  useEffect(() => {
    if (!isDemo && title && typeof document !== "undefined") {
      document.title = `Visual Builder: ${title} — Šumadija sajam`;
    }
  }, [title, isDemo]);

  if (!isLoaded) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#1f2124] text-[#eceef1] gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-[#e4761b]" />
        <p className="text-sm text-[#9ca3af]">Učitavanje Visual Page Buildera...</p>
      </div>
    );
  }

  if (!isDemo && (notFoundError || !page)) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#1f2124] text-[#eceef1] gap-4 p-6 text-center">
        <AlertCircle className="h-10 w-10 text-red-400" />
        <div className="space-y-1">
          <h1 className="text-xl font-display font-bold">Stranica nije pronađena</h1>
          <p className="text-sm text-[#9ca3af] max-w-md">
            Stranica sa oznakom <span className="font-mono text-[#eceef1]">{id}</span> ne postoji u bazi ili je obrisana.
          </p>
        </div>
        <Button asChild variant="outline" className="gap-2 border-[#3a3f47] text-[#eceef1] hover:bg-[#2c3036]">
          <Link to="/admin/pages">
            <ArrowLeft className="h-4 w-4" />
            Nazad na listu stranica
          </Link>
        </Button>
      </div>
    );
  }

  if (isDemo) {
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

  const publicUrl = getPagePublicUrl(page.slug);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {convertedFromLegacy && (
        <div className="sr-only">
          Postojeći sadržaj stranice je konvertovan u Visual Builder blokove.
        </div>
      )}
      <VisualPageBuilder
        pageTitle={title || page.slug}
        previewUrl={publicUrl}
        initialBlocks={blocks}
        dataSource={dataSource}
        pageMeta={{
          slug: page.slug,
          title,
          status,
          onChangeTitle: setTitle,
          onChangeStatus: setStatus,
        }}
        onSave={async (savedBlocks) => {
          setBlocks(savedBlocks);
          const { error } = await updatePageTranslation(page.id, {
            language_code: "sr-Latn",
            title: title.trim() || page.slug,
            status,
            blocks: savedBlocks as any,
            seo_metadata: { editor: "visual" },
          });

          if (error) {
            return { syncedToDb: false, error: new Error(error.message) };
          }

          setConvertedFromLegacy(false);
          saveRevision(
            "page",
            page.id,
            title.trim() || page.slug,
            {
              title: title.trim() || page.slug,
              status,
              category: page.translation?.seo_metadata?.category || "",
              blocks: savedBlocks,
            },
            `Visual Builder izmena: ${title.trim() || page.slug}`
          );
          logAuditEvent({
            action: "UPDATE",
            entity_type: "page",
            entity_id: page.id,
            entity_name: title.trim() || page.slug,
            details: { editor: "visual", status, blocksCount: savedBlocks.length },
          });

          return { syncedToDb: true, error: null };
        }}
      />
    </div>
  );
}
