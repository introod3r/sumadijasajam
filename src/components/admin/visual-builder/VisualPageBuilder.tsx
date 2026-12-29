import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  AnyVisualBlock,
  VisualBlockStyle,
  VisualBlockType,
  VISUAL_BLOCK_LABELS,
  BUILDER_TEMPLATES,
  createDefaultVisualBlock,
  SAMPLE_BUILDER_PAGE,
} from "@/lib/cms/visualBlocks";
import { saveVisualBuilderBlocks } from "@/lib/api/visualBuilder";
import { VisualWidgetPalette } from "./VisualWidgetPalette";
import { VisualInspector } from "./VisualInspector";
import { VisualCanvasRenderer } from "./VisualCanvasRenderer";
import { VisualNavigatorPanel } from "./VisualNavigatorPanel";
import { Button } from "@/components/ui/button";
import {
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Save,
  Undo2,
  Redo2,
  Plus,
  ArrowLeft,
  Layers,
  LayoutTemplate,
  Trash2,
  ExternalLink,
  ListTree,
  MoreVertical,
  Download,
  Upload,
  Settings,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

type DeviceMode = "desktop" | "tablet" | "mobile";

const MAX_HISTORY = 50;

export interface VisualBuilderPageMeta {
  slug: string;
  title: string;
  status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";
  onChangeTitle: (title: string) => void;
  onChangeStatus: (status: "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED") => void;
}

interface VisualPageBuilderProps {
  initialBlocks?: AnyVisualBlock[];
  onSave?: (
    blocks: AnyVisualBlock[]
  ) => Promise<{ syncedToDb: boolean; error: Error | null }> | void;
  pageTitle?: string;
  previewUrl?: string;
  dataSource?: "supabase" | "local" | "default";
  pageMeta?: VisualBuilderPageMeta;
}

export function VisualPageBuilder({
  initialBlocks = SAMPLE_BUILDER_PAGE,
  onSave,
  pageTitle = "Visual Page Builder",
  previewUrl = "/test-builder",
  dataSource,
  pageMeta,
}: VisualPageBuilderProps) {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(initialBlocks);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<"elements" | "inspector">("elements");
  const [insertAtIndex, setInsertAtIndex] = useState<number | null>(null);
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [isLivePreview, setIsLivePreview] = useState(false);
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [copiedStyle, setCopiedStyle] = useState<Partial<VisualBlockStyle> | null>(null);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isPageSettingsOpen, setIsPageSettingsOpen] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // History stack for Undo/Redo (capped at MAX_HISTORY)
  const [history, setHistory] = useState<AnyVisualBlock[][]>([initialBlocks]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const blocksRef = useRef(blocks);
  const historyRef = useRef(history);
  const historyIndexRef = useRef(historyIndex);

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  useEffect(() => {
    historyRef.current = history;
    historyIndexRef.current = historyIndex;
  }, [history, historyIndex]);

  // Restore saved builder theme preference (default: Elementor-style dark mode)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("visual_builder_theme");
      if (saved === "light") setIsDarkMode(false);
      else setIsDarkMode(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  // Apply `.vb-dark` on <html> while mounted so Radix portals match builder chrome cleanly
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (isDarkMode) root.classList.add("vb-dark");
    else root.classList.remove("vb-dark");
    return () => {
      root.classList.remove("vb-dark");
    };
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("visual_builder_theme", next ? "dark" : "light");
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  };

  // Open navigator by default on wide desktop viewports (client-side only to avoid hydration mismatch)
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 1280) {
      setIsNavigatorOpen(true);
    }
  }, []);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!isDirty || typeof window === "undefined") return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const commitBlocks = useCallback((newBlocks: AnyVisualBlock[]) => {
    const base = historyRef.current.slice(0, historyIndexRef.current + 1);
    base.push(newBlocks);
    if (base.length > MAX_HISTORY) {
      base.shift();
    }
    const nextIdx = base.length - 1;
    historyRef.current = base;
    historyIndexRef.current = nextIdx;
    blocksRef.current = newBlocks;
    setHistory(base);
    setHistoryIndex(nextIdx);
    setBlocks(newBlocks);
    setIsDirty(true);
  }, []);

  const handleUndo = useCallback(() => {
    const idx = historyIndexRef.current;
    if (idx > 0) {
      const nextIdx = idx - 1;
      const nextBlocks = historyRef.current[nextIdx];
      historyIndexRef.current = nextIdx;
      blocksRef.current = nextBlocks;
      setHistoryIndex(nextIdx);
      setBlocks(nextBlocks);
      setIsDirty(true);
    }
  }, []);

  const handleRedo = useCallback(() => {
    const idx = historyIndexRef.current;
    if (idx < historyRef.current.length - 1) {
      const nextIdx = idx + 1;
      const nextBlocks = historyRef.current[nextIdx];
      historyIndexRef.current = nextIdx;
      blocksRef.current = nextBlocks;
      setHistoryIndex(nextIdx);
      setBlocks(nextBlocks);
      setIsDirty(true);
    }
  }, []);

  // Add widget (either at specific slot or end)
  const handleAddWidget = useCallback(
    (type: VisualBlockType, atIndex?: number | null) => {
      const newBlock = createDefaultVisualBlock(type);
      const next = [...blocksRef.current];
      const targetIndex = atIndex !== null && atIndex !== undefined ? atIndex : insertAtIndex;
      if (targetIndex !== null && targetIndex !== undefined) {
        next.splice(Math.max(0, Math.min(targetIndex, next.length)), 0, newBlock);
      } else {
        next.push(newBlock);
      }
      commitBlocks(next);
      setInsertAtIndex(null);
      setSelectedBlockId(newBlock.id);
      setActiveSidebarTab("inspector");
      toast.success(`Dodat element: ${VISUAL_BLOCK_LABELS[type] || type}`);
    },
    [commitBlocks, insertAtIndex]
  );

  // Drop widget directly from palette onto canvas slot
  const handleDropNewWidget = useCallback(
    (type: VisualBlockType, atIndex: number) => {
      handleAddWidget(type, atIndex);
    },
    [handleAddWidget]
  );

  // Request inserting a widget at a specific slot from the canvas "+" button
  const handleRequestInsertAtIndex = useCallback((idx: number) => {
    setInsertAtIndex(idx);
    setActiveSidebarTab("elements");
    setIsLeftPanelOpen(true);
    setIsLivePreview(false);
  }, []);

  // Select block
  const handleSelectBlock = useCallback((id: string) => {
    setSelectedBlockId(id);
    setInsertAtIndex(null);
    setActiveSidebarTab("inspector");
    setIsLeftPanelOpen(true);
  }, []);

  // Update block
  const handleUpdateBlock = useCallback(
    (updated: AnyVisualBlock) => {
      const next = blocksRef.current.map((b) => (b.id === updated.id ? updated : b));
      commitBlocks(next);
    },
    [commitBlocks]
  );

  // Move block up/down
  const handleMoveBlock = useCallback(
    (index: number, direction: "up" | "down") => {
      const next = [...blocksRef.current];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= next.length) return;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      commitBlocks(next);
    },
    [commitBlocks]
  );

  // Reorder block via drag-and-drop (canvas or Navigator)
  const handleReorderBlock = useCallback(
    (fromIndex: number, toIndex: number) => {
      const next = [...blocksRef.current];
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= next.length ||
        toIndex >= next.length ||
        fromIndex === toIndex
      ) {
        return;
      }
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      commitBlocks(next);
    },
    [commitBlocks]
  );

  // Duplicate block
  const handleDuplicateBlock = useCallback(
    (index: number) => {
      const original = blocksRef.current[index];
      if (!original) return;
      const duplicate: AnyVisualBlock = {
        ...JSON.parse(JSON.stringify(original)),
        id: `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const next = [...blocksRef.current];
      next.splice(index + 1, 0, duplicate);
      commitBlocks(next);
      setSelectedBlockId(duplicate.id);
      toast.info("Sekcija je duplirana.");
    },
    [commitBlocks]
  );

  // Delete block
  const handleDeleteBlock = useCallback(
    (index: number) => {
      const target = blocksRef.current[index];
      const next = blocksRef.current.filter((_, i) => i !== index);
      commitBlocks(next);
      if (target && selectedBlockId === target.id) {
        setSelectedBlockId(null);
        setActiveSidebarTab("elements");
      }
      toast.info("Sekcija je obrisana.");
    },
    [commitBlocks, selectedBlockId]
  );

  // Toggle visibility on all devices from Navigator
  const handleToggleVisibility = useCallback(
    (id: string) => {
      const next = blocksRef.current.map((b) => {
        if (b.id !== id) return b;
        const isHiddenAll =
          Boolean(b.style.hideDesktop) &&
          Boolean(b.style.hideTablet) &&
          Boolean(b.style.hideMobile);
        return {
          ...b,
          style: {
            ...b.style,
            hideDesktop: !isHiddenAll,
            hideTablet: !isHiddenAll,
            hideMobile: !isHiddenAll,
          },
        };
      });
      commitBlocks(next);
    },
    [commitBlocks]
  );

  // Copy/Paste style (keeps target's label and anchorId)
  const handleCopyStyle = useCallback((block: AnyVisualBlock) => {
    const {
      bgTheme,
      paddingY,
      containerWidth,
      borderRadius,
      cardShadow,
      textAlign,
      animation,
      hideDesktop,
      hideTablet,
      hideMobile,
      customClasses,
    } = block.style;
    setCopiedStyle({
      bgTheme,
      paddingY,
      containerWidth,
      borderRadius,
      cardShadow,
      textAlign,
      animation,
      hideDesktop,
      hideTablet,
      hideMobile,
      customClasses,
    });
    toast.success("Stil sekcije je kopiran.");
  }, []);

  const handlePasteStyle = useCallback(
    (blockId: string) => {
      if (!copiedStyle) return;
      const next = blocksRef.current.map((b) =>
        b.id === blockId ? { ...b, style: { ...b.style, ...copiedStyle } } : b
      );
      commitBlocks(next);
      toast.success("Stil je primenjen na sekciju.");
    },
    [commitBlocks, copiedStyle]
  );

  // Load ready-made template
  const handleLoadTemplate = (templateId: string) => {
    const template = BUILDER_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    commitBlocks(template.build());
    setSelectedBlockId(null);
    setInsertAtIndex(null);
    toast.success(`Učitan šablon: ${template.label}`);
  };

  // Export JSON
  const handleExportJson = () => {
    try {
      const payload = JSON.stringify(
        { version: 1, exportedAt: new Date().toISOString(), blocks: blocksRef.current },
        null,
        2
      );
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `visual-builder-page-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Stranica je izvezena u JSON fajl.");
    } catch {
      toast.error("Izvoz nije uspeo.");
    }
  };

  // Import JSON
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const imported = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.blocks)
          ? parsed.blocks
          : null;
        if (!imported) {
          toast.error("Neispravan JSON format.");
          return;
        }
        const valid = imported.every(
          (item: any) =>
            item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.type === "string" &&
            item.style &&
            typeof item.style === "object"
        );
        if (!valid) {
          toast.error("Uvezeni fajl ne sadrži validne sekcije Visual Buildera.");
          return;
        }
        commitBlocks(imported as AnyVisualBlock[]);
        setSelectedBlockId(null);
        setInsertAtIndex(null);
        toast.success(`Uvezeno sekcija: ${imported.length}`);
      } catch {
        toast.error("Greška pri čitanju JSON fajla.");
      }
    };
    reader.readAsText(file);
  };

  // Clear all blocks
  const handleClearCanvas = () => {
    commitBlocks([]);
    setSelectedBlockId(null);
    setInsertAtIndex(null);
    setActiveSidebarTab("elements");
    setIsClearDialogOpen(false);
    toast.info("Sve sekcije su uklonjene (koristite Undo da ih vratite).");
  };

  // Save changes to Supabase + localStorage
  const handleSave = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const result = onSave
        ? await onSave(blocksRef.current)
        : await saveVisualBuilderBlocks(blocksRef.current);

      setIsDirty(false);
      setLastSavedAt(new Date().toLocaleTimeString("sr-RS", { hour: "2-digit", minute: "2-digit" }));

      if (result && "syncedToDb" in result) {
        if (result.syncedToDb) {
          toast.success("Stranica je sačuvana u bazi i objavljena!", {
            description: `Sve izmene su odmah vidljive svim posetiocima na ${previewUrl}.`,
          });
        } else {
          toast.warning("Sačuvano lokalno u ovom pregledaču", {
            description: result.error?.message
              ? `Nije upisano u bazu: ${result.error.message}`
              : "Prijavite se kao administrator za sinhronizaciju sa bazom.",
          });
        }
      } else {
        toast.success("Stranica je sačuvana!", {
          description: `Otvorite ${previewUrl} za javni prikaz.`,
        });
      }
    } catch (err: any) {
      toast.error("Greška pri čuvanju stranice", {
        description: err?.message || "Pokušajte ponovo.",
      });
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, onSave, previewUrl]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable ||
          Boolean(target.closest('[contenteditable="true"]')));

      const isMod = e.ctrlKey || e.metaKey;

      if (isMod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
        return;
      }

      if (e.key === "Escape") {
        if (insertAtIndex !== null) {
          setInsertAtIndex(null);
        } else if (selectedBlockId) {
          setSelectedBlockId(null);
          setActiveSidebarTab("elements");
        }
        return;
      }

      if (isMod && e.key === "\\") {
        e.preventDefault();
        setIsLivePreview(false);
        setIsLeftPanelOpen((prev) => !prev);
        return;
      }

      if (isEditable || !isMod) return;

      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, handleSave, insertAtIndex, selectedBlockId]);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  const getCanvasWidth = () => {
    if (device === "mobile") return "375px";
    if (device === "tablet") return "768px";
    return "100%";
  };

  const isFullWidthDesktop =
    device === "desktop" && (isLivePreview || (!isLeftPanelOpen && !isNavigatorOpen));

  return (
    <div
      className={`h-screen w-full flex flex-col overflow-hidden font-sans text-foreground bg-background ${
        isDarkMode ? "vb-dark" : ""
      }`}
    >
      {/* Hidden JSON import input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImportJson}
      />

      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="h-14 bg-background border-b px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 select-none z-50 shadow-sm">
        {/* Left: Exit, Public link & Page Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            to="/admin/pages"
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border rounded px-2.5 py-1.5 transition-colors bg-muted/20 shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Nazad u CMS</span>
          </Link>

          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden lg:flex items-center gap-1 text-xs hover:underline border rounded px-2.5 py-1.5 transition-colors font-semibold shrink-0 ${
              isDarkMode
                ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20"
                : "text-primary border-primary/30 bg-primary/5"
            }`}
          >
            <span>Javni prikaz</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="h-4 w-px bg-border hidden md:block" />

          <div className="min-w-0 hidden md:flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                isDirty ? "bg-amber-500" : "bg-emerald-500"
              }`}
              title={
                isDirty
                  ? "Imate nesačuvane izmene"
                  : dataSource === "supabase"
                  ? "Sinhronizovano sa bazom"
                  : "Spremno za uređivanje"
              }
            />
            <h2 className="text-xs font-bold truncate max-w-[160px] xl:max-w-xs text-foreground">
              {pageTitle}
            </h2>
            {isDirty ? (
              <span
                className={`hidden xl:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 shrink-0 ${
                  isDarkMode ? "text-amber-300" : "text-amber-700"
                }`}
              >
                Nesačuvano
              </span>
            ) : lastSavedAt ? (
              <span className="hidden xl:inline-block text-[10px] text-muted-foreground tabular-nums shrink-0">
                Sačuvano {lastSavedAt}
              </span>
            ) : dataSource === "supabase" ? (
              <span
                className={`hidden xl:inline-block text-[10px] font-semibold shrink-0 ${
                  isDarkMode ? "text-emerald-400" : "text-emerald-700"
                }`}
              >
                DB
              </span>
            ) : null}
          </div>
        </div>

        {/* Center: Device Switcher, History, Templates */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="flex items-center rounded-lg border bg-muted/40 p-0.5 shadow-inner">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "desktop"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Desktop prikaz (100%)"
              aria-label="Desktop prikaz"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("tablet")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "tablet"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Tablet prikaz (768px)"
              aria-label="Tablet prikaz"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "mobile"
                  ? "bg-background text-foreground shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Mobilni prikaz (375px)"
              aria-label="Mobilni prikaz"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>

          <div className="h-4 w-px bg-border hidden md:block" />

          {/* Undo / Redo */}
          <div className="hidden md:flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyIndex === 0}
              className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Poništi (Ctrl+Z)"
              aria-label="Poništi"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Ponovi (Ctrl+Y / Ctrl+Shift+Z)"
              aria-label="Ponovi"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>

          {/* Templates Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <LayoutTemplate className="h-3.5 w-3.5 text-accent" />
                <span className="hidden lg:inline">Šabloni</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-72">
              <DropdownMenuLabel className="text-xs">Gotovi šabloni stranica</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {BUILDER_TEMPLATES.map((tpl) => (
                <DropdownMenuItem
                  key={tpl.id}
                  onClick={() => handleLoadTemplate(tpl.id)}
                  className="flex flex-col items-start gap-0.5 py-2 cursor-pointer"
                >
                  <span className="text-xs font-semibold text-foreground">{tpl.label}</span>
                  <span className="text-[11px] text-muted-foreground leading-snug">
                    {tpl.description}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {pageMeta && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPageSettingsOpen(true)}
              className="h-8 gap-1.5 text-xs cursor-pointer"
              title="Podešavanja stranice (naslov i status objave)"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Stranica</span>
            </Button>
          )}

          {/* More actions: Export / Import / Clear */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                title="Više opcija"
                aria-label="Više opcija"
              >
                <MoreVertical className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-xs">Alati stranice</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleExportJson} className="text-xs cursor-pointer gap-2">
                <Download className="h-3.5 w-3.5" />
                Izvezi JSON
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => fileInputRef.current?.click()}
                className="text-xs cursor-pointer gap-2"
              >
                <Upload className="h-3.5 w-3.5" />
                Uvezi JSON
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-xs cursor-pointer gap-2 lg:hidden">
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Otvori javni prikaz
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setIsClearDialogOpen(true)}
                className="text-xs cursor-pointer gap-2 text-destructive focus:text-destructive"
                disabled={blocks.length === 0}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Obriši sve sekcije
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right: Theme, Navigator, Preview & Save */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleDarkMode}
            className="h-8 w-8 p-0 cursor-pointer"
            title={isDarkMode ? "Prebaci na svetli režim" : "Prebaci na tamni režim"}
            aria-label={isDarkMode ? "Prebaci na svetli režim" : "Prebaci na tamni režim"}
          >
            {isDarkMode ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </Button>

          <Button
            type="button"
            variant={!isLeftPanelOpen && !isLivePreview ? "outline" : "secondary"}
            size="sm"
            onClick={() => {
              setIsLivePreview(false);
              setIsLeftPanelOpen((prev) => !prev);
            }}
            className="h-8 w-8 p-0 cursor-pointer"
            title={
              isLeftPanelOpen && !isLivePreview
                ? "Sakrij levi panel (Ctrl+\\)"
                : "Prikaži levi panel (Ctrl+\\)"
            }
            aria-label={
              isLeftPanelOpen && !isLivePreview ? "Sakrij levi panel" : "Prikaži levi panel"
            }
          >
            {isLeftPanelOpen && !isLivePreview ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            )}
          </Button>

          <Button
            type="button"
            variant={isNavigatorOpen && !isLivePreview ? "secondary" : "outline"}
            size="sm"
            onClick={() => {
              setIsLivePreview(false);
              setIsNavigatorOpen((prev) => !prev);
            }}
            className="h-8 gap-1.5 text-xs cursor-pointer"
            title="Stablo sekcija (Navigator)"
          >
            <ListTree className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Navigator</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsLivePreview((prev) => !prev)}
            className="h-8 gap-1.5 text-xs cursor-pointer"
            title={
              isLivePreview
                ? "Prikaži panele za uređivanje"
                : "Sakrij sve panele i prikaži stranicu u punoj širini"
            }
          >
            {isLivePreview ? (
              <>
                <EyeOff className={`h-3.5 w-3.5 ${isDarkMode ? "text-accent" : "text-primary"}`} />
                <span className="hidden sm:inline">Panele</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pretprikaz</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="h-8 gap-1.5 text-xs bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer shadow-sm"
            title="Sačuvaj i objavi (Ctrl+S)"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? "Čuvanje..." : "Sačuvaj & Objavi"}</span>
          </Button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar: Widget Palette / Inspector with Elementor-style collapse handle */}
        {!isLivePreview && (
          <div className="relative flex shrink-0 z-30">
            {isLeftPanelOpen && (
              <aside className="w-80 sm:w-[400px] bg-background border-r flex flex-col shrink-0 shadow-md">
                <div className="grid grid-cols-2 border-b text-xs font-semibold shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveSidebarTab("elements")}
                    className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                      activeSidebarTab === "elements"
                        ? isDarkMode
                          ? "border-accent text-accent bg-accent/10"
                          : "border-primary text-primary bg-primary/5"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                    <span>Elementi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSidebarTab("inspector")}
                    className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                      activeSidebarTab === "inspector"
                        ? isDarkMode
                          ? "border-accent text-accent bg-accent/10"
                          : "border-primary text-primary bg-primary/5"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Layers className="h-4 w-4" />
                    <span>Podešavanja</span>
                    {selectedBlock && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${isDarkMode ? "bg-accent" : "bg-primary"}`}
                      />
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {activeSidebarTab === "elements" ? (
                    <VisualWidgetPalette
                      onAddWidget={(type) => handleAddWidget(type)}
                      insertAtIndex={insertAtIndex}
                      onCancelInsert={() => setInsertAtIndex(null)}
                    />
                  ) : (
                    <VisualInspector
                      block={selectedBlock}
                      hasCopiedStyle={Boolean(copiedStyle)}
                      onUpdateBlock={handleUpdateBlock}
                      onCopyStyle={handleCopyStyle}
                      onPasteStyle={handlePasteStyle}
                    />
                  )}
                </div>
              </aside>
            )}

            {/* Elementor-style floating vertical collapse/expand handle */}
            <button
              type="button"
              onClick={() => setIsLeftPanelOpen((prev) => !prev)}
              title={
                isLeftPanelOpen ? "Sakrij levi panel (Ctrl+\\)" : "Prikaži levi panel (Ctrl+\\)"
              }
              aria-label={isLeftPanelOpen ? "Sakrij levi panel" : "Prikaži levi panel"}
              className="absolute top-1/2 -translate-y-1/2 -right-5 h-14 w-5 flex items-center justify-center rounded-r-md border border-l-0 bg-card text-muted-foreground hover:text-accent hover:bg-muted shadow-md transition-colors cursor-pointer z-40"
            >
              {isLeftPanelOpen ? (
                <ChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}

        {/* Center: Live Interactive Canvas (stays WYSIWYG light theme like Elementor) */}
        <main
          className={`flex-1 overflow-y-auto w-full h-full flex flex-col items-center justify-start transition-all ${
            isFullWidthDesktop ? "p-0" : "p-2 sm:p-6"
          } ${isDarkMode ? "vb-canvas-backdrop-dark" : "vb-canvas-backdrop-light"}`}
        >
          <div
            className={`vb-canvas-light transition-all duration-300 overflow-visible my-0 min-h-screen ${
              isFullWidthDesktop
                ? "rounded-none border-0 shadow-none mb-0"
                : "rounded-xl border border-black/10 shadow-2xl mb-32"
            }`}
            style={{
              width: getCanvasWidth(),
              maxWidth: "100%",
            }}
          >
            <VisualCanvasRenderer
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              deviceMode={device}
              hasCopiedStyle={Boolean(copiedStyle)}
              onSelectBlock={handleSelectBlock}
              onMoveBlock={handleMoveBlock}
              onReorderBlock={handleReorderBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onDeleteBlock={handleDeleteBlock}
              onAddBlockAtIndex={handleRequestInsertAtIndex}
              onDropNewWidget={handleDropNewWidget}
              onCopyStyle={handleCopyStyle}
              onPasteStyle={handlePasteStyle}
              isLivePreview={isLivePreview}
            />
          </div>
        </main>

        {/* Right Docked Navigator Panel with matching collapse handle */}
        {!isLivePreview && (
          <div className="relative flex shrink-0 z-30">
            <button
              type="button"
              onClick={() => setIsNavigatorOpen((prev) => !prev)}
              title={isNavigatorOpen ? "Sakrij Navigator" : "Prikaži Navigator"}
              aria-label={isNavigatorOpen ? "Sakrij Navigator" : "Prikaži Navigator"}
              className="absolute top-1/2 -translate-y-1/2 -left-5 h-14 w-5 flex items-center justify-center rounded-l-md border border-r-0 bg-card text-muted-foreground hover:text-accent hover:bg-muted shadow-md transition-colors cursor-pointer z-40"
            >
              {isNavigatorOpen ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
            </button>

            {isNavigatorOpen && (
              <VisualNavigatorPanel
                blocks={blocks}
                selectedBlockId={selectedBlockId}
                onSelectBlock={handleSelectBlock}
                onReorder={handleReorderBlock}
                onDuplicate={handleDuplicateBlock}
                onDelete={handleDeleteBlock}
                onToggleVisibility={handleToggleVisibility}
                onClose={() => setIsNavigatorOpen(false)}
              />
            )}
          </div>
        )}
      </div>

      {/* Clear Canvas Confirmation */}
      <AlertDialog open={isClearDialogOpen} onOpenChange={setIsClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Obrisati sve sekcije sa stranice?</AlertDialogTitle>
            <AlertDialogDescription>
              Sve trenutno dodate sekcije ({blocks.length}) biće uklonjene sa radnog platna. Možete ih vratiti pomoću dugmeta Undo (Ctrl+Z) pre čuvanja.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Otkaži</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearCanvas}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Obriši sve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Page Settings Dialog (Title & Publish Status) */}
      {pageMeta && (
        <Dialog open={isPageSettingsOpen} onOpenChange={setIsPageSettingsOpen}>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle>Podešavanja stranice</DialogTitle>
              <DialogDescription>
                Izmenite naslov i status objave. Izmene se primenjuju kada kliknete „Sačuvaj & Objavi”.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="vb-page-title">Naslov stranice</Label>
                <Input
                  id="vb-page-title"
                  value={pageMeta.title}
                  onChange={(e) => {
                    pageMeta.onChangeTitle(e.target.value);
                    setIsDirty(true);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vb-page-status">Status objave</Label>
                <select
                  id="vb-page-status"
                  value={pageMeta.status}
                  onChange={(e) => {
                    pageMeta.onChangeStatus(
                      e.target.value as VisualBuilderPageMeta["status"]
                    );
                    setIsDirty(true);
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="DRAFT">Nacrt (Draft)</option>
                  <option value="REVIEW">Na pregledu</option>
                  <option value="APPROVED">Odobreno</option>
                  <option value="PUBLISHED">Objavljeno (Javno)</option>
                  <option value="ARCHIVED">Arhivirano</option>
                </select>
              </div>
              <div className="rounded-md bg-muted/50 border px-3 py-2 text-xs text-muted-foreground">
                Javni URL: <span className="font-mono text-foreground">{previewUrl}</span>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setIsPageSettingsOpen(false)}>
                Gotovo
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
