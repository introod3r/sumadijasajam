import React, { useState, useEffect, useRef } from "react";
import { 
  AnyVisualBlock, 
  VisualBlockType, 
  createDefaultVisualBlock,
  SAMPLE_BUILDER_PAGE 
} from "@/lib/cms/visualBlocks";
import { VisualWidgetPalette } from "./VisualWidgetPalette";
import { VisualInspector } from "./VisualInspector";
import { VisualCanvasRenderer } from "./VisualCanvasRenderer";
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
  Sparkles,
  Layers,
  LayoutTemplate,
  CheckCircle2,
  Trash2,
  ExternalLink
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

type DeviceMode = "desktop" | "tablet" | "mobile";

interface VisualPageBuilderProps {
  initialBlocks?: AnyVisualBlock[];
  onSave?: (blocks: AnyVisualBlock[]) => void;
  pageTitle?: string;
}

export function VisualPageBuilder({
  initialBlocks = SAMPLE_BUILDER_PAGE,
  onSave,
  pageTitle = "Elementor Visual Builder Demo",
}: VisualPageBuilderProps) {
  const [blocks, setBlocks] = useState<AnyVisualBlock[]>(initialBlocks);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<"elements" | "inspector">("elements");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [isLivePreview, setIsLivePreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // History stack for Undo/Redo
  const [history, setHistory] = useState<AnyVisualBlock[][]>([initialBlocks]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Canvas scroll container ref
  const canvasScrollRef = useRef<HTMLDivElement>(null);

  // Push state to history
  const updateBlocksWithHistory = (newBlocks: AnyVisualBlock[]) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(newBlocks);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setBlocks(newBlocks);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setBlocks(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setBlocks(history[historyIndex + 1]);
    }
  };

  // Add block
  const handleAddWidget = (type: VisualBlockType, atIndex?: number) => {
    const newBlock = createDefaultVisualBlock(type);
    const newBlocks = [...blocks];
    if (atIndex !== undefined) {
      newBlocks.splice(atIndex, 0, newBlock);
    } else {
      newBlocks.push(newBlock);
    }
    updateBlocksWithHistory(newBlocks);
    setSelectedBlockId(newBlock.id);
    setActiveSidebarTab("inspector");
    toast.success(`Dodat element: ${type}`);
  };

  // Select block
  const handleSelectBlock = (id: string) => {
    setSelectedBlockId(id);
    setActiveSidebarTab("inspector");
  };

  // Update selected block
  const handleUpdateBlock = (updated: AnyVisualBlock) => {
    const newBlocks = blocks.map((b) => (b.id === updated.id ? updated : b));
    updateBlocksWithHistory(newBlocks);
  };

  // Move block
  const handleMoveBlock = (index: number, direction: "up" | "down") => {
    const newBlocks = [...blocks];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;

    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;
    updateBlocksWithHistory(newBlocks);
  };

  // Duplicate block
  const handleDuplicateBlock = (index: number) => {
    const original = blocks[index];
    const duplicate: AnyVisualBlock = {
      ...JSON.parse(JSON.stringify(original)),
      id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    const newBlocks = [...blocks];
    newBlocks.splice(index + 1, 0, duplicate);
    updateBlocksWithHistory(newBlocks);
    setSelectedBlockId(duplicate.id);
    toast.info("Blok je dupliciran.");
  };

  // Delete block
  const handleDeleteBlock = (index: number) => {
    const newBlocks = blocks.filter((_, i) => i !== index);
    updateBlocksWithHistory(newBlocks);
    setSelectedBlockId(null);
    setActiveSidebarTab("elements");
    toast.info("Blok je obrisan.");
  };

  // Load Template preset
  const handleLoadTemplate = (templateName: string) => {
    let newTemplate: AnyVisualBlock[] = [];
    if (templateName === "full") {
      newTemplate = [
        createDefaultVisualBlock("hero"),
        createDefaultVisualBlock("statsCounter"),
        createDefaultVisualBlock("heading"),
        createDefaultVisualBlock("featuresGrid"),
        createDefaultVisualBlock("ctaBanner"),
        createDefaultVisualBlock("faqAccordion"),
        createDefaultVisualBlock("gallery"),
        createDefaultVisualBlock("contactCard"),
      ];
    } else if (templateName === "exhibitors") {
      newTemplate = [
        createDefaultVisualBlock("hero"),
        createDefaultVisualBlock("featuresGrid"),
        createDefaultVisualBlock("statsCounter"),
        createDefaultVisualBlock("ctaBanner"),
        createDefaultVisualBlock("contactCard"),
      ];
    } else if (templateName === "faq") {
      newTemplate = [
        createDefaultVisualBlock("heading"),
        createDefaultVisualBlock("faqAccordion"),
        createDefaultVisualBlock("contactCard"),
      ];
    }
    updateBlocksWithHistory(newTemplate);
    setSelectedBlockId(null);
    toast.success("Učitan šablon: " + templateName);
  };

  // Save changes
  const handleSave = () => {
    setIsSaving(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("visual_builder_demo_page", JSON.stringify(blocks));
    }
    if (onSave) {
      onSave(blocks);
    }
    setTimeout(() => {
      setIsSaving(false);
      toast.success("Stranica je uspešno sačuvana i objavljena!", {
        description: "Svi vizuelni blokovi su sačuvani i odmah vidljivi na /test-builder.",
      });
    }, 400);
  };

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  // Viewport width calculator
  const getCanvasWidth = () => {
    if (device === "mobile") return "375px";
    if (device === "tablet") return "768px";
    return "100%";
  };

  return (
    <div className="fixed inset-0 z-[999999] flex flex-col bg-neutral-900 overflow-hidden font-sans text-foreground">
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <header className="h-14 bg-background border-b px-4 flex items-center justify-between shrink-0 select-none z-50 shadow-sm">
        {/* Left: Exit & Page Title */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/pages"
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border rounded px-2.5 py-1.5 transition-colors bg-muted/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Nazad u CMS</span>
          </Link>

          <a
            href="/test-builder"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1 text-xs text-primary hover:underline border border-primary/30 rounded px-2.5 py-1.5 transition-colors bg-primary/5 font-semibold"
          >
            <span>Otvori Javni Sajt</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="h-4 w-px bg-border hidden sm:block" />
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-xs font-bold truncate max-w-[150px] sm:max-w-xs text-foreground">
                {pageTitle}
              </h2>
            </div>
          </div>
        </div>

        {/* Center: Device Switcher & History & Template Selector */}
        <div className="flex items-center gap-1 sm:gap-3">
          {/* Responsive switcher */}
          <div className="flex items-center rounded-lg border bg-muted/40 p-0.5 shadow-inner">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "desktop" ? "bg-background text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Desktop prikaz (100%)"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("tablet")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "tablet" ? "bg-background text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Tablet prikaz (768px)"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`p-1.5 rounded-md text-xs transition-all cursor-pointer ${
                device === "mobile" ? "bg-background text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
              title="Mobilni prikaz (375px)"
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
              className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-30 cursor-pointer"
              title="Poništi (Undo)"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyIndex === history.length - 1}
              className="p-1.5 rounded hover:bg-muted text-muted-foreground disabled:opacity-30 cursor-pointer"
              title="Ponovi (Redo)"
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
            <DropdownMenuContent align="center" className="w-56">
              <DropdownMenuLabel className="text-xs">Gotovi Izgledi Stranica</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleLoadTemplate("full")} className="text-xs cursor-pointer">
                🌟 Kompletna Prezentacija (Sve sekcije)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleLoadTemplate("exhibitors")} className="text-xs cursor-pointer">
                🎪 Ponuda za Izlagače
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleLoadTemplate("faq")} className="text-xs cursor-pointer">
                ❓ Česta Pitanja & Kontakt
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right: Live Preview & Save */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsLivePreview(!isLivePreview)}
            className="h-8 gap-1.5 text-xs cursor-pointer"
          >
            {isLivePreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">Prikaži panele</span>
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
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isSaving ? "Čuvanje..." : "Sačuvaj & Objavi"}</span>
          </Button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar: Elements / Inspector (Hidden in live preview) */}
        {!isLivePreview && (
          <aside className="w-80 sm:w-96 bg-background border-r flex flex-col shrink-0 z-30 shadow-md">
            {/* Sidebar Tab Switcher */}
            <div className="grid grid-cols-2 border-b text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveSidebarTab("elements")}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                  activeSidebarTab === "elements"
                    ? "border-primary text-primary bg-primary/5"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Plus className="h-4 w-4" />
                <span>Dodaj Element</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSidebarTab("inspector")}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                  activeSidebarTab === "inspector"
                    ? "border-primary text-primary bg-primary/5"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>Podešavanja</span>
                {selectedBlock && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </button>
            </div>

            {/* Sidebar View Switcher */}
            <div className="flex-1 overflow-y-auto">
              {activeSidebarTab === "elements" ? (
                <VisualWidgetPalette onAddWidget={(type) => handleAddWidget(type)} />
              ) : (
                <VisualInspector
                  block={selectedBlock}
                  onUpdateBlock={handleUpdateBlock}
                  onClose={() => setSelectedBlockId(null)}
                />
              )}
            </div>
          </aside>
        )}

        {/* Center: Live Interactive Canvas with Dedicated Smooth Scrolling */}
        <main
          ref={canvasScrollRef}
          className="flex-1 overflow-y-auto w-full h-full p-2 sm:p-6 flex flex-col items-center justify-start bg-neutral-800/80"
        >
          <div
            className="bg-background shadow-2xl transition-all duration-300 rounded-xl overflow-visible border my-0 mb-32 min-h-screen"
            style={{
              width: getCanvasWidth(),
              maxWidth: "100%",
            }}
          >
            <VisualCanvasRenderer
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={handleSelectBlock}
              onMoveBlock={handleMoveBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onDeleteBlock={handleDeleteBlock}
              onAddBlockAtIndex={(idx) => handleAddWidget("featuresGrid", idx)}
              isLivePreview={isLivePreview}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
