import React, { useState } from "react";
import { AnyVisualBlock, VISUAL_BLOCK_LABELS } from "@/lib/cms/visualBlocks";
import {
  GripVertical,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  X,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VisualNavigatorPanelProps {
  blocks: AnyVisualBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onToggleVisibility: (id: string) => void;
  onClose: () => void;
}

export function VisualNavigatorPanel({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onReorder,
  onDuplicate,
  onDelete,
  onToggleVisibility,
  onClose,
}: VisualNavigatorPanelProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  return (
    <aside className="w-64 bg-background border-l flex flex-col shrink-0 z-30 shadow-md">
      <div className="h-10 px-3 border-b bg-muted/40 flex items-center justify-between">
        <span className="text-xs font-bold flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-primary" />
          Navigator ({blocks.length})
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground cursor-pointer p-1"
          aria-label="Zatvori navigator"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {blocks.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8">
            Nema sekcija na stranici.
          </p>
        ) : (
          blocks.map((block, index) => {
            const isSelected = block.id === selectedBlockId;
            const isHiddenAll =
              block.style.hideDesktop && block.style.hideTablet && block.style.hideMobile;
            const label = block.style.label || VISUAL_BLOCK_LABELS[block.type] || block.type;
            return (
              <div
                key={block.id}
                draggable
                onDragStart={() => setDragIdx(index)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverIdx(index);
                }}
                onDragLeave={() => setOverIdx(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null && dragIdx !== index) {
                    onReorder(dragIdx, index);
                  }
                  setDragIdx(null);
                  setOverIdx(null);
                }}
                onDragEnd={() => {
                  setDragIdx(null);
                  setOverIdx(null);
                }}
                onClick={() => onSelectBlock(block.id)}
                className={cn(
                  "group flex items-center gap-1.5 rounded-md border px-2 py-2 text-xs cursor-pointer transition-all",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary font-semibold"
                    : "border-transparent hover:bg-muted text-foreground",
                  overIdx === index && dragIdx !== index && "border-t-2 border-t-accent",
                  isHiddenAll && "opacity-50"
                )}
              >
                <GripVertical className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0 cursor-grab" />
                <span className="flex-1 truncate" title={label}>
                  {index + 1}. {label}
                </span>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleVisibility(block.id);
                    }}
                    title={isHiddenAll ? "Prikaži na svim uređajima" : "Sakrij na svim uređajima"}
                    className="p-0.5 hover:text-primary cursor-pointer"
                  >
                    {isHiddenAll ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicate(index);
                    }}
                    title="Dupliraj"
                    className="p-0.5 hover:text-primary cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(index);
                    }}
                    title="Obriši"
                    className="p-0.5 hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-2.5 border-t bg-muted/20 text-[10px] text-muted-foreground">
        Prevucite redove za brzu promenu redosleda sekcija.
      </div>
    </aside>
  );
}
