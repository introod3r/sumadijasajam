import React from "react";
import { Plus, GripVertical, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AnyBlockType, defaultBlockValues } from "@/lib/cms/blocks";
import { blockRegistry, BlockType } from "./BlockRegistry";

interface PageBuilderProps {
  blocks: AnyBlockType[];
  onChange: (blocks: AnyBlockType[]) => void;
}

export function PageBuilder({ blocks, onChange }: PageBuilderProps) {
  const addBlock = (type: BlockType) => {
    const newBlock = { ...defaultBlockValues[type] } as AnyBlockType;
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (index: number, updatedData: AnyBlockType) => {
    const newBlocks = [...blocks];
    newBlocks[index] = updatedData;
    onChange(newBlocks);
  };

  const moveBlock = (index: number, direction: "up" | "down") => {
    const newBlocks = [...blocks];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;
    
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex] as AnyBlockType;
    newBlocks[targetIndex] = temp as AnyBlockType;
    
    onChange(newBlocks);
  };

  const removeBlock = (index: number) => {
    const newBlocks = [...blocks];
    newBlocks.splice(index, 1);
    onChange(newBlocks);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">Sadržaj Stranice (Blokovi)</h3>
          <p className="text-sm text-muted-foreground">
            Dodajte i organizujte sekcije na ovoj stranici.
          </p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Dodaj Blok
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(Object.keys(blockRegistry) as BlockType[]).map((type) => (
              <DropdownMenuItem key={type} onClick={() => addBlock(type)}>
                <div className="flex flex-col">
                  <span className="font-medium">{blockRegistry[type].label}</span>
                  <span className="text-xs text-muted-foreground">{blockRegistry[type].description}</span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-4">
        {blocks.map((block, index) => {
          // Dynamic component resolution
          const registryEntry = blockRegistry[block.type as BlockType];
          if (!registryEntry) return null;
          
          const EditorComponent = registryEntry.Editor;

          return (
            <Card key={index} className="overflow-hidden border group transition-all hover:border-primary/40">
              <div className="bg-muted/50 px-4 py-2 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="cursor-grab text-muted-foreground hover:text-foreground">
                    <GripVertical className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">{registryEntry.label}</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    #{index + 1}
                  </span>
                </div>
                
                <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7"
                    disabled={index === 0}
                    onClick={() => moveBlock(index, "up")}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(index, "down")}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <div className="w-px h-4 bg-border mx-1" />
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => removeBlock(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="p-4">
                <EditorComponent 
                  data={block as any} 
                  onChange={(updated) => updateBlock(index, updated)} 
                />
              </div>
            </Card>
          );
        })}

        {blocks.length === 0 && (
          <div className="text-center p-12 border-2 border-dashed rounded-xl border-muted-foreground/25 bg-muted/10">
            <h4 className="text-sm font-medium">Stranica je prazna</h4>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Počnite tako što ćete dodati prvi blok sadržaja.
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Dodaj Blok
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {(Object.keys(blockRegistry) as BlockType[]).map((type) => (
                  <DropdownMenuItem key={type} onClick={() => addBlock(type)}>
                    {blockRegistry[type].label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </div>
  );
}
