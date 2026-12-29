import React, { useState } from "react";
import {
  AnyVisualBlock,
  VisualBlockStyle,
  VisualAnimation,
  VISUAL_BLOCK_LABELS,
  FeatureItem,
  FaqItem,
  StatItem,
  TestimonialItem,
  PricingTier,
  TabItem,
  LogoItem,
  TeamMemberItem,
  TimelineItem,
} from "@/lib/cms/visualBlocks";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FolderOpen,
  Plus,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Paintbrush,
  FileText,
  Settings,
  ClipboardCopy,
  ClipboardPaste,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { WysiwygEditor } from "@/components/admin/WysiwygEditor";

interface VisualInspectorProps {
  block: AnyVisualBlock | null;
  hasCopiedStyle?: boolean;
  onUpdateBlock: (updated: AnyVisualBlock) => void;
  onCopyStyle?: (block: AnyVisualBlock) => void;
  onPasteStyle?: (blockId: string) => void;
}

const FEATURE_ICONS = [
  "Building",
  "Shield",
  "Users",
  "Award",
  "Sparkles",
  "MapPin",
  "Check",
  "Calendar",
];

function mkId(p: string) {
  return `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
}

export function VisualInspector({
  block,
  hasCopiedStyle = false,
  onUpdateBlock,
  onCopyStyle,
  onPasteStyle,
}: VisualInspectorProps) {
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [onMediaPicked, setOnMediaPicked] = useState<((url: string) => void) | null>(null);

  if (!block) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <Paintbrush className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p className="text-xs font-medium">Nijedan element nije izabran.</p>
        <p className="text-[11px] mt-1">
          Kliknite na bilo koji blok na radnom platnu ili u Navigatoru da otvorite podešavanja.
        </p>
      </div>
    );
  }

  const updateContent = (partial: any) => {
    onUpdateBlock({ ...block, ...partial });
  };

  const updateStyle = (stylePartial: Partial<VisualBlockStyle>) => {
    onUpdateBlock({ ...block, style: { ...block.style, ...stylePartial } });
  };

  const pickMedia = (callback: (url: string) => void) => {
    setOnMediaPicked(() => callback);
    setIsMediaOpen(true);
  };

  const MediaField = ({
    label,
    value,
    onChange,
    placeholder = "https://...",
  }: {
    label: string;
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
  }) => (
    <div className="space-y-1.5">
      <Label className="text-[11px]">{label}</Label>
      <div className="flex gap-1.5">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-8 text-xs"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 px-2 shrink-0"
          title="Izaberi iz Medijske biblioteke"
          onClick={() => pickMedia(onChange)}
        >
          <FolderOpen className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="p-3 border-b bg-muted/40 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">
            Uređivanje sekcije
          </span>
          <h3 className="text-xs font-bold text-foreground truncate">
            {block.style.label || VISUAL_BLOCK_LABELS[block.type]}
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onCopyStyle && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              title="Kopiraj stil"
              onClick={() => onCopyStyle(block)}
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
            </Button>
          )}
          {onPasteStyle && hasCopiedStyle && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 border-accent text-accent"
              title="Nalepi kopirani stil"
              onClick={() => onPasteStyle(block.id)}
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="content" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start rounded-none border-b h-10 p-0 bg-muted/20 shrink-0">
          <TabsTrigger
            value="content"
            className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5"
          >
            <FileText className="h-3.5 w-3.5 mr-1" />
            Sadržaj
          </TabsTrigger>
          <TabsTrigger
            value="style"
            className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5"
          >
            <Paintbrush className="h-3.5 w-3.5 mr-1" />
            Stil
          </TabsTrigger>
          <TabsTrigger
            value="advanced"
            className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5"
          >
            <Settings className="h-3.5 w-3.5 mr-1" />
            Napredno
          </TabsTrigger>
        </TabsList>

        {/* ========== CONTENT TAB ========== */}
        <TabsContent value="content" className="flex-1 overflow-y-auto p-3.5 space-y-4 m-0">
          {/* HERO */}
          {block.type === "hero" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Bedž oznaka</Label>
                <Input
                  value={block.badge || ""}
                  onChange={(e) => updateContent({ badge: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Glavni naslov</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Podnaslov / Opis</Label>
                <Textarea
                  value={block.subtitle || ""}
                  onChange={(e) => updateContent({ subtitle: e.target.value })}
                  className="text-xs h-20"
                />
              </div>
              <MediaField
                label="Pozadinska slika"
                value={block.imageUrl || ""}
                onChange={(url) => updateContent({ imageUrl: url })}
              />
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <Label>Zatamnjenje pozadine</Label>
                  <span className="tabular-nums text-muted-foreground">
                    {block.overlayOpacity ?? 75}%
                  </span>
                </div>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[block.overlayOpacity ?? 75]}
                  onValueChange={([val]) => updateContent({ overlayOpacity: val })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                <div className="space-y-1">
                  <Label className="text-[10px]">Glavno dugme</Label>
                  <Input
                    value={block.primaryButtonText || ""}
                    onChange={(e) => updateContent({ primaryButtonText: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Link</Label>
                  <Input
                    value={block.primaryButtonUrl || ""}
                    onChange={(e) => updateContent({ primaryButtonUrl: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Sekundarno dugme</Label>
                  <Input
                    value={block.secondaryButtonText || ""}
                    onChange={(e) => updateContent({ secondaryButtonText: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Link</Label>
                  <Input
                    value={block.secondaryButtonUrl || ""}
                    onChange={(e) => updateContent({ secondaryButtonUrl: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>
              </div>
            </>
          )}

          {/* HEADING */}
          {block.type === "heading" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Nad-oznaka (Eyebrow)</Label>
                <Input
                  value={block.eyebrow || ""}
                  onChange={(e) => updateContent({ eyebrow: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Tekst naslova</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Podnaslov</Label>
                <Textarea
                  value={block.subtitle || ""}
                  onChange={(e) => updateContent({ subtitle: e.target.value })}
                  className="text-xs h-16"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px]">HTML nivo</Label>
                <Select value={block.level} onValueChange={(v) => updateContent({ level: v })}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h1">H1 (Glavni naslov)</SelectItem>
                    <SelectItem value="h2">H2 (Sekcija)</SelectItem>
                    <SelectItem value="h3">H3 (Podnaslov)</SelectItem>
                    <SelectItem value="h4">H4 (Manji naslov)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <Label className="text-[11px]">Prikaži dekorativnu liniju</Label>
                <Switch
                  checked={Boolean(block.showDivider)}
                  onCheckedChange={(v) => updateContent({ showDivider: v })}
                />
              </div>
            </>
          )}

          {/* RICH TEXT (Tiptap WYSIWYG!) */}
          {block.type === "richText" && (
            <div className="space-y-2">
              <Label className="text-[11px] font-semibold">Vizuelni tekst editor (Tiptap)</Label>
              <WysiwygEditor
                value={block.contentHtml}
                onChange={(html) => updateContent({ contentHtml: html })}
              />
            </div>
          )}

          {/* FEATURES GRID */}
          {block.type === "featuresGrid" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Naslov sekcije</Label>
                <Input
                  value={block.title || ""}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Podnaslov</Label>
                <Input
                  value={block.subtitle || ""}
                  onChange={(e) => updateContent({ subtitle: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label className="text-[11px]">Kolone</Label>
                  <Select
                    value={String(block.columns)}
                    onValueChange={(v) => updateContent({ columns: Number(v) as 2 | 3 | 4 })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 kolone</SelectItem>
                      <SelectItem value="3">3 kolone</SelectItem>
                      <SelectItem value="4">4 kolone</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px]">Stil kartice</Label>
                  <Select
                    value={block.cardStyle || "elevated"}
                    onValueChange={(v) => updateContent({ cardStyle: v })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="elevated">Podignuta</SelectItem>
                      <SelectItem value="bordered">Uokvirena</SelectItem>
                      <SelectItem value="flat">Ravna</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Stavke ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: FeatureItem = {
                        id: mkId("feat"),
                        iconName: "Sparkles",
                        title: "Nova pogodnost",
                        description: "Kratak opis pogodnosti.",
                      };
                      updateContent({ items: [...block.items, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Select
                        value={item.iconName}
                        onValueChange={(v) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], iconName: v };
                          updateContent({ items: arr });
                        }}
                      >
                        <SelectTrigger className="h-7 w-28 text-[11px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FEATURE_ICONS.map((ic) => (
                            <SelectItem key={ic} value={ic} className="text-xs">
                              {ic}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ items: block.items.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], title: e.target.value };
                        updateContent({ items: arr });
                      }}
                      placeholder="Naslov"
                      className="h-7 text-xs"
                    />
                    <Textarea
                      value={item.description}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], description: e.target.value };
                        updateContent({ items: arr });
                      }}
                      placeholder="Opis"
                      className="text-xs h-12"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <Input
                        value={item.linkText || ""}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], linkText: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Tekst linka"
                        className="h-7 text-[11px]"
                      />
                      <Input
                        value={item.linkUrl || ""}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], linkUrl: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="/link"
                        className="h-7 text-[11px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* CTA BANNER */}
          {block.type === "ctaBanner" && (
            <>
              <InputField label="Bedž" value={block.badge || ""} onChange={(v) => updateContent({ badge: v })} />
              <InputField label="Naslov" value={block.title} onChange={(v) => updateContent({ title: v })} />
              <div className="space-y-1.5">
                <Label className="text-[11px]">Opis</Label>
                <Textarea
                  value={block.description}
                  onChange={(e) => updateContent({ description: e.target.value })}
                  className="text-xs h-16"
                />
              </div>
              <MediaField
                label="Pozadinska slika (opciono)"
                value={block.bgImageUrl || ""}
                onChange={(url) => updateContent({ bgImageUrl: url })}
              />
              <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                <InputField label="Dugme 1" value={block.buttonText} onChange={(v) => updateContent({ buttonText: v })} />
                <InputField label="Link 1" value={block.buttonUrl} onChange={(v) => updateContent({ buttonUrl: v })} />
                <InputField label="Dugme 2" value={block.secondaryButtonText || ""} onChange={(v) => updateContent({ secondaryButtonText: v })} />
                <InputField label="Link 2" value={block.secondaryButtonUrl || ""} onChange={(v) => updateContent({ secondaryButtonUrl: v })} />
              </div>
            </>
          )}

          {/* FAQ ACCORDION */}
          {block.type === "faqAccordion" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Pitanja ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: FaqItem = {
                        id: mkId("faq"),
                        question: "Novo pitanje?",
                        answer: "Odgovor...",
                      };
                      updateContent({ items: [...block.items, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-foreground">#{idx + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ items: block.items.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={item.question}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], question: e.target.value };
                        updateContent({ items: arr });
                      }}
                      className="h-7 text-xs font-semibold"
                    />
                    <Textarea
                      value={item.answer}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], answer: e.target.value };
                        updateContent({ items: arr });
                      }}
                      className="text-xs h-16"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* STATS COUNTER */}
          {block.type === "statsCounter" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-[11px] font-semibold">Brojači ({block.items.length})</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] px-2"
                  onClick={() => {
                    const next: StatItem = {
                      id: mkId("stat"),
                      value: "100",
                      label: "Novi pokazatelj",
                      suffix: "+",
                    };
                    updateContent({ items: [...block.items, next] });
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" /> Dodaj
                </Button>
              </div>
              {block.items.map((stat, idx) => (
                <div key={stat.id} className="p-2 rounded-lg border bg-muted/20 space-y-1.5">
                  <div className="flex gap-1.5">
                    <Input
                      value={stat.value}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], value: e.target.value };
                        updateContent({ items: arr });
                      }}
                      placeholder="Broj"
                      className="h-7 text-xs font-bold tabular-nums"
                    />
                    <Input
                      value={stat.suffix || ""}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], suffix: e.target.value };
                        updateContent({ items: arr });
                      }}
                      placeholder="Sufiks"
                      className="h-7 w-20 text-xs"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive shrink-0"
                      onClick={() =>
                        updateContent({ items: block.items.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <Input
                    value={stat.label}
                    onChange={(e) => {
                      const arr = [...block.items];
                      arr[idx] = { ...arr[idx], label: e.target.value };
                      updateContent({ items: arr });
                    }}
                    placeholder="Naziv"
                    className="h-7 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {/* IMAGE */}
          {block.type === "image" && (
            <>
              <MediaField
                label="Slika"
                value={block.imageUrl}
                onChange={(url) => updateContent({ imageUrl: url })}
              />
              <InputField label="Alt tekst" value={block.altText || ""} onChange={(v) => updateContent({ altText: v })} />
              <InputField label="Potpis ispod slike" value={block.caption || ""} onChange={(v) => updateContent({ caption: v })} />
              <div className="space-y-1.5">
                <Label className="text-[11px]">Proporcija</Label>
                <Select
                  value={block.aspectRatio || "16/9"}
                  onValueChange={(v) => updateContent({ aspectRatio: v })}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Original (Auto)</SelectItem>
                    <SelectItem value="16/9">16:9</SelectItem>
                    <SelectItem value="4/3">4:3</SelectItem>
                    <SelectItem value="1/1">1:1</SelectItem>
                    <SelectItem value="21/9">21:9 (Panorama)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* GALLERY (previously completely missing!) */}
          {block.type === "gallery" && (
            <>
              <InputField label="Naslov galerije" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <div className="space-y-1.5">
                <Label className="text-[11px]">Broj kolona</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([2, 3, 4] as const).map((col) => (
                    <Button
                      key={col}
                      type="button"
                      size="sm"
                      variant={block.columns === col ? "default" : "outline"}
                      className="h-7 text-xs"
                      onClick={() => updateContent({ columns: col })}
                    >
                      {col}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Slike ({block.images.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() =>
                      pickMedia((url) =>
                        updateContent({
                          images: [...block.images, { id: mkId("g"), url, caption: "" }],
                        })
                      )
                    }
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj sliku
                  </Button>
                </div>
                {block.images.map((img, idx) => (
                  <div key={img.id} className="p-2 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <img src={img.url} alt="" className="h-10 w-14 rounded object-cover border shrink-0 bg-muted" />
                      <Input
                        value={img.caption || ""}
                        onChange={(e) => {
                          const arr = [...block.images];
                          arr[idx] = { ...arr[idx], caption: e.target.value };
                          updateContent({ images: arr });
                        }}
                        placeholder="Opis slike..."
                        className="h-7 text-xs flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive shrink-0"
                        onClick={() =>
                          updateContent({ images: block.images.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* CONTACT CARD */}
          {block.type === "contactCard" && (
            <>
              <InputField label="Naslov" value={block.title} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Telefon" value={block.phone || ""} onChange={(v) => updateContent({ phone: v })} />
              <InputField label="Email" value={block.email || ""} onChange={(v) => updateContent({ email: v })} />
              <InputField label="Adresa" value={block.address || ""} onChange={(v) => updateContent({ address: v })} />
              <InputField label="Radno vreme" value={block.workingHours || ""} onChange={(v) => updateContent({ workingHours: v })} />
              <div className="flex items-center justify-between pt-2 border-t">
                <Label className="text-[11px]">Dugme „Otvori u mapama”</Label>
                <Switch
                  checked={Boolean(block.showMapButton)}
                  onCheckedChange={(v) => updateContent({ showMapButton: v })}
                />
              </div>
            </>
          )}

          {/* SPACER / DIVIDER (previously completely missing!) */}
          {block.type === "spacerDivider" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Visina razmaka</Label>
                <Select value={block.height} onValueChange={(v) => updateContent({ height: v })}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h-6">Mali (24px)</SelectItem>
                    <SelectItem value="h-12">Srednji (48px)</SelectItem>
                    <SelectItem value="h-20">Veliki (80px)</SelectItem>
                    <SelectItem value="h-32">Ekstra veliki (128px)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <Label className="text-[11px]">Prikaži horizontalnu liniju</Label>
                <Switch
                  checked={Boolean(block.showLine)}
                  onCheckedChange={(v) => updateContent({ showLine: v })}
                />
              </div>
            </>
          )}

          {/* ---- ELEMENTOR PRO & ADDON INSPECTORS ---- */}

          {/* TESTIMONIAL SLIDER */}
          {block.type === "testimonialSlider" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Utisci ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: TestimonialItem = {
                        id: mkId("tm"),
                        quote: "Odlično iskustvo na sajmu!",
                        author: "Ime Prezime",
                        role: "Pozicija",
                        company: "Kompanija",
                        rating: 5,
                      };
                      updateContent({ items: [...block.items, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-muted-foreground">#{idx + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ items: block.items.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Textarea
                      value={item.quote}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], quote: e.target.value };
                        updateContent({ items: arr });
                      }}
                      className="text-xs h-16"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <Input
                        value={item.author}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], author: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Autor"
                        className="h-7 text-xs"
                      />
                      <Input
                        value={item.company || ""}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], company: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Kompanija"
                        className="h-7 text-xs"
                      />
                    </div>
                    <MediaField
                      label="Avatar (opciono)"
                      value={item.avatarUrl || ""}
                      onChange={(url) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], avatarUrl: url };
                        updateContent({ items: arr });
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* PRICING TABLE */}
          {block.type === "pricingTable" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="grid grid-cols-2 gap-1.5">
                {([2, 3] as const).map((col) => (
                  <Button
                    key={col}
                    type="button"
                    size="sm"
                    variant={block.columns === col ? "default" : "outline"}
                    className="h-7 text-xs"
                    onClick={() => updateContent({ columns: col })}
                  >
                    {col} kolone
                  </Button>
                ))}
              </div>
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Paketi ({block.tiers.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: PricingTier = {
                        id: mkId("tier"),
                        name: "Novi paket",
                        price: "2.500",
                        period: "RSD / m²",
                        features: ["Stavka 1", "Stavka 2"],
                        buttonText: "Prijavi se",
                        buttonUrl: "/izlagaci/prijava",
                      };
                      updateContent({ tiers: [...block.tiers, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.tiers.map((tier, idx) => (
                  <div key={tier.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-1.5 text-[10px] font-medium cursor-pointer">
                        <Switch
                          checked={Boolean(tier.highlighted)}
                          onCheckedChange={(v) => {
                            const arr = [...block.tiers];
                            arr[idx] = { ...arr[idx], highlighted: v };
                            updateContent({ tiers: arr });
                          }}
                        />
                        Istaknut paket
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ tiers: block.tiers.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={tier.name}
                      onChange={(e) => {
                        const arr = [...block.tiers];
                        arr[idx] = { ...arr[idx], name: e.target.value };
                        updateContent({ tiers: arr });
                      }}
                      placeholder="Naziv paketa"
                      className="h-7 text-xs font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <Input
                        value={tier.price}
                        onChange={(e) => {
                          const arr = [...block.tiers];
                          arr[idx] = { ...arr[idx], price: e.target.value };
                          updateContent({ tiers: arr });
                        }}
                        placeholder="Cena"
                        className="h-7 text-xs"
                      />
                      <Input
                        value={tier.period}
                        onChange={(e) => {
                          const arr = [...block.tiers];
                          arr[idx] = { ...arr[idx], period: e.target.value };
                          updateContent({ tiers: arr });
                        }}
                        placeholder="Period"
                        className="h-7 text-xs"
                      />
                    </div>
                    <Input
                      value={tier.badge || ""}
                      onChange={(e) => {
                        const arr = [...block.tiers];
                        arr[idx] = { ...arr[idx], badge: e.target.value };
                        updateContent({ tiers: arr });
                      }}
                      placeholder="Bedž (npr. Najpopularnije)"
                      className="h-7 text-[11px]"
                    />
                    <div className="space-y-1">
                      <Label className="text-[10px]">Stavke (po jedna u redu)</Label>
                      <Textarea
                        value={tier.features.join("\n")}
                        onChange={(e) => {
                          const arr = [...block.tiers];
                          arr[idx] = { ...arr[idx], features: e.target.value.split("\n") };
                          updateContent({ tiers: arr });
                        }}
                        className="text-[11px] h-20"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Input
                        value={tier.buttonText}
                        onChange={(e) => {
                          const arr = [...block.tiers];
                          arr[idx] = { ...arr[idx], buttonText: e.target.value };
                          updateContent({ tiers: arr });
                        }}
                        placeholder="Dugme"
                        className="h-7 text-[11px]"
                      />
                      <Input
                        value={tier.buttonUrl}
                        onChange={(e) => {
                          const arr = [...block.tiers];
                          arr[idx] = { ...arr[idx], buttonUrl: e.target.value };
                          updateContent({ tiers: arr });
                        }}
                        placeholder="/link"
                        className="h-7 text-[11px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* COUNTDOWN TIMER */}
          {block.type === "countdownTimer" && (
            <>
              <InputField label="Nad-oznaka" value={block.eyebrow || ""} onChange={(v) => updateContent({ eyebrow: v })} />
              <InputField label="Naslov" value={block.title} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Ciljni datum i vreme</Label>
                <Input
                  type="datetime-local"
                  value={block.targetDate}
                  onChange={(e) => updateContent({ targetDate: e.target.value })}
                  className="h-8 text-xs"
                />
              </div>
              <InputField label="Poruka po isteku" value={block.expiredText || ""} onChange={(v) => updateContent({ expiredText: v })} />
              <div className="grid grid-cols-2 gap-2">
                <InputField label="Dugme" value={block.buttonText || ""} onChange={(v) => updateContent({ buttonText: v })} />
                <InputField label="Link" value={block.buttonUrl || ""} onChange={(v) => updateContent({ buttonUrl: v })} />
              </div>
            </>
          )}

          {/* TABS SHOWCASE */}
          {block.type === "tabsShowcase" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Tabovi ({block.tabs.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: TabItem = {
                        id: mkId("tab"),
                        label: "Novi tab",
                        title: "Naslov sadržaja",
                        description: "Opis sadržaja taba.",
                        bullets: ["Prednost 1"],
                      };
                      updateContent({ tabs: [...block.tabs, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.tabs.map((tab, idx) => (
                  <div key={tab.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        value={tab.label}
                        onChange={(e) => {
                          const arr = [...block.tabs];
                          arr[idx] = { ...arr[idx], label: e.target.value };
                          updateContent({ tabs: arr });
                        }}
                        placeholder="Naziv taba"
                        className="h-7 text-xs font-semibold flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ tabs: block.tabs.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={tab.title}
                      onChange={(e) => {
                        const arr = [...block.tabs];
                        arr[idx] = { ...arr[idx], title: e.target.value };
                        updateContent({ tabs: arr });
                      }}
                      placeholder="Naslov"
                      className="h-7 text-xs"
                    />
                    <Textarea
                      value={tab.description}
                      onChange={(e) => {
                        const arr = [...block.tabs];
                        arr[idx] = { ...arr[idx], description: e.target.value };
                        updateContent({ tabs: arr });
                      }}
                      className="text-xs h-14"
                    />
                    <MediaField
                      label="Slika (opciono)"
                      value={tab.imageUrl || ""}
                      onChange={(url) => {
                        const arr = [...block.tabs];
                        arr[idx] = { ...arr[idx], imageUrl: url };
                        updateContent({ tabs: arr });
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* LOGO CAROUSEL */}
          {block.type === "logoCarousel" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="flex items-center justify-between">
                <Label className="text-[11px]">Crno-beli logotipi do hover-a</Label>
                <Switch
                  checked={block.grayscale !== false}
                  onCheckedChange={(v) => updateContent({ grayscale: v })}
                />
              </div>
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Partneri ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: LogoItem = { id: mkId("logo"), name: "Novi partner", linkUrl: "#" };
                      updateContent({ items: [...block.items, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.items.map((item, idx) => (
                  <div key={item.id} className="p-2 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex gap-1.5">
                      <Input
                        value={item.name}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], name: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Naziv partnera"
                        className="h-7 text-xs flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive shrink-0"
                        onClick={() =>
                          updateContent({ items: block.items.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <MediaField
                      label="Logo slika (opciono)"
                      value={item.imageUrl || ""}
                      onChange={(url) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], imageUrl: url };
                        updateContent({ items: arr });
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* TEAM GRID */}
          {block.type === "teamGrid" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Članovi ({block.members.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: TeamMemberItem = {
                        id: mkId("mem"),
                        name: "Ime Prezime",
                        role: "Funkcija",
                      };
                      updateContent({ members: [...block.members, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.members.map((m, idx) => (
                  <div key={m.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        value={m.name}
                        onChange={(e) => {
                          const arr = [...block.members];
                          arr[idx] = { ...arr[idx], name: e.target.value };
                          updateContent({ members: arr });
                        }}
                        className="h-7 text-xs font-semibold flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() =>
                          updateContent({ members: block.members.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={m.role}
                      onChange={(e) => {
                        const arr = [...block.members];
                        arr[idx] = { ...arr[idx], role: e.target.value };
                        updateContent({ members: arr });
                      }}
                      placeholder="Uloga"
                      className="h-7 text-xs"
                    />
                    <MediaField
                      label="Fotografija (opciono)"
                      value={m.photoUrl || ""}
                      onChange={(url) => {
                        const arr = [...block.members];
                        arr[idx] = { ...arr[idx], photoUrl: url };
                        updateContent({ members: arr });
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* BEFORE / AFTER */}
          {block.type === "beforeAfter" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <InputField label="Oznaka PRE" value={block.beforeLabel} onChange={(v) => updateContent({ beforeLabel: v })} />
              <MediaField label="Slika PRE" value={block.beforeImageUrl} onChange={(url) => updateContent({ beforeImageUrl: url })} />
              <InputField label="Oznaka POSLE" value={block.afterLabel} onChange={(v) => updateContent({ afterLabel: v })} />
              <MediaField label="Slika POSLE" value={block.afterImageUrl} onChange={(url) => updateContent({ afterImageUrl: url })} />
            </>
          )}

          {/* VIDEO EMBED */}
          {block.type === "videoEmbed" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <InputField
                label="YouTube ili Vimeo URL"
                value={block.videoUrl}
                onChange={(v) => updateContent({ videoUrl: v })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
              <InputField label="Potpis" value={block.caption || ""} onChange={(v) => updateContent({ caption: v })} />
            </>
          )}

          {/* TIMELINE */}
          {block.type === "timeline" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Koraci ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const next: TimelineItem = {
                        id: mkId("tl"),
                        timeOrDate: "16:00",
                        title: "Nova aktivnost",
                        description: "Kratak opis...",
                      };
                      updateContent({ items: [...block.items, next] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>
                {block.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 rounded-lg border bg-muted/20 space-y-1.5">
                    <div className="flex gap-1.5">
                      <Input
                        value={item.timeOrDate}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], timeOrDate: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Vreme/Datum"
                        className="h-7 w-24 text-xs"
                      />
                      <Input
                        value={item.badge || ""}
                        onChange={(e) => {
                          const arr = [...block.items];
                          arr[idx] = { ...arr[idx], badge: e.target.value };
                          updateContent({ items: arr });
                        }}
                        placeholder="Oznaka"
                        className="h-7 text-xs flex-1"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive shrink-0"
                        onClick={() =>
                          updateContent({ items: block.items.filter((_, i) => i !== idx) })
                        }
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], title: e.target.value };
                        updateContent({ items: arr });
                      }}
                      className="h-7 text-xs font-semibold"
                    />
                    <Textarea
                      value={item.description}
                      onChange={(e) => {
                        const arr = [...block.items];
                        arr[idx] = { ...arr[idx], description: e.target.value };
                        updateContent({ items: arr });
                      }}
                      className="text-xs h-14"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* MAP EMBED */}
          {block.type === "mapEmbed" && (
            <>
              <InputField label="Naslov" value={block.title || ""} onChange={(v) => updateContent({ title: v })} />
              <InputField label="Podnaslov" value={block.subtitle || ""} onChange={(v) => updateContent({ subtitle: v })} />
              <InputField label="Pretraga na mapi" value={block.query} onChange={(v) => updateContent({ query: v })} />
              <div className="space-y-1.5">
                <Label className="text-[11px]">Visina mape</Label>
                <Select value={block.height} onValueChange={(v) => updateContent({ height: v })}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h-72">Kompaktna (288px)</SelectItem>
                    <SelectItem value="h-96">Standardna (384px)</SelectItem>
                    <SelectItem value="h-[480px]">Visoka (480px)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <Label className="text-[11px]">Prikaži karticu sa adresom</Label>
                <Switch
                  checked={Boolean(block.showAddressCard)}
                  onCheckedChange={(v) => updateContent({ showAddressCard: v })}
                />
              </div>
              {block.showAddressCard && (
                <InputField label="Adresa na kartici" value={block.address || ""} onChange={(v) => updateContent({ address: v })} />
              )}
            </>
          )}
        </TabsContent>

        {/* ========== STYLE TAB ========== */}
        <TabsContent value="style" className="flex-1 overflow-y-auto p-3.5 space-y-4 m-0">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold">Pozadina sekcije</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: "Bela", val: "white", bg: "bg-white text-neutral-900" },
                { label: "Siva", val: "surface", bg: "bg-surface text-foreground" },
                { label: "Zelena", val: "primary", bg: "bg-primary text-white" },
                { label: "Tamna", val: "dark", bg: "bg-neutral-950 text-white" },
                { label: "Providna", val: "transparent", bg: "bg-transparent border" },
                { label: "Gradijent", val: "gradient", bg: "bg-gradient-to-r from-[#0C2A1E] to-[#14503A] text-white" },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => updateStyle({ bgTheme: item.val as any })}
                  className={`p-2 rounded text-[11px] font-medium border text-center transition-all cursor-pointer ${
                    block.style.bgTheme === item.val
                      ? "ring-2 ring-primary border-primary shadow-sm font-bold"
                      : "opacity-80 hover:opacity-100"
                  } ${item.bg}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Vertikalni razmak (Padding Y)</Label>
            <Select
              value={block.style.paddingY || "py-14"}
              onValueChange={(val) => updateStyle({ paddingY: val as any })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="py-4">Kompaktan (py-4)</SelectItem>
                <SelectItem value="py-8">Mali (py-8)</SelectItem>
                <SelectItem value="py-14">Standardan (py-14)</SelectItem>
                <SelectItem value="py-20">Veliki (py-20)</SelectItem>
                <SelectItem value="py-28">Ekstra veliki (py-28)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Širina kontejnera</Label>
            <Select
              value={block.style.containerWidth || "max-w-7xl"}
              onValueChange={(val) => updateStyle({ containerWidth: val as any })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="max-w-3xl">Uzak (768px)</SelectItem>
                <SelectItem value="max-w-5xl">Srednji (1024px)</SelectItem>
                <SelectItem value="max-w-7xl">Standardni (1280px)</SelectItem>
                <SelectItem value="w-full">Puna širina (100%)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Poravnanje teksta</Label>
            <div className="flex gap-1">
              {[
                { val: "text-left", icon: AlignLeft, label: "Levo" },
                { val: "text-center", icon: AlignCenter, label: "Centar" },
                { val: "text-right", icon: AlignRight, label: "Desno" },
              ].map((align) => {
                const Icon = align.icon;
                return (
                  <Button
                    key={align.val}
                    type="button"
                    size="sm"
                    variant={block.style.textAlign === align.val ? "default" : "outline"}
                    className="flex-1 h-7 text-xs gap-1"
                    onClick={() => updateStyle({ textAlign: align.val as any })}
                  >
                    <Icon className="h-3 w-3" />
                    {align.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Zaobljenost (Radius)</Label>
            <Select
              value={block.style.borderRadius || "rounded-lg"}
              onValueChange={(val) => updateStyle({ borderRadius: val as any })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rounded-none">Oštro (0px)</SelectItem>
                <SelectItem value="rounded-lg">Standardno (8px)</SelectItem>
                <SelectItem value="rounded-2xl">Moderno (16px)</SelectItem>
                <SelectItem value="rounded-3xl">Ekstra (24px)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Senka kartica</Label>
            <Select
              value={block.style.cardShadow || "shadow-none"}
              onValueChange={(val) => updateStyle({ cardShadow: val as any })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="shadow-none">Bez senke</SelectItem>
                <SelectItem value="shadow-sm">Mala</SelectItem>
                <SelectItem value="shadow-md">Srednja</SelectItem>
                <SelectItem value="shadow-xl">Duboka</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>

        {/* ========== ADVANCED TAB ========== */}
        <TabsContent value="advanced" className="flex-1 overflow-y-auto p-3.5 space-y-4 m-0">
          <InputField
            label="Naziv sekcije (u Navigatoru)"
            value={block.style.label || ""}
            onChange={(v) => updateStyle({ label: v })}
            placeholder={VISUAL_BLOCK_LABELS[block.type]}
          />

          <InputField
            label="HTML sidro / ID (za #link)"
            value={block.style.anchorId || ""}
            onChange={(v) => updateStyle({ anchorId: v.replace(/[^a-zA-Z0-9-_]/g, "") })}
            placeholder="npr. cenovnik"
          />

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Ulazna animacija</Label>
            <Select
              value={block.style.animation || "none"}
              onValueChange={(val) => updateStyle({ animation: val as VisualAnimation })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Bez animacije</SelectItem>
                <SelectItem value="fade-in">Fade In</SelectItem>
                <SelectItem value="slide-up">Slide Up</SelectItem>
                <SelectItem value="zoom-in">Zoom In</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold block">Responsivna vidljivost</Label>
            <div className="flex items-center justify-between text-xs">
              <span>Sakrij na desktopu</span>
              <Switch
                checked={Boolean(block.style.hideDesktop)}
                onCheckedChange={(v) => updateStyle({ hideDesktop: v })}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Sakrij na tabletu</span>
              <Switch
                checked={Boolean(block.style.hideTablet)}
                onCheckedChange={(v) => updateStyle({ hideTablet: v })}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Sakrij na mobilnom</span>
              <Switch
                checked={Boolean(block.style.hideMobile)}
                onCheckedChange={(v) => updateStyle({ hideMobile: v })}
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Prilagođene CSS / Tailwind klase</Label>
            <Input
              value={block.style.customClasses || ""}
              onChange={(e) => updateStyle({ customClasses: e.target.value })}
              placeholder="npr: border-t-2 border-accent"
              className="h-8 text-xs font-mono"
            />
          </div>
        </TabsContent>
      </Tabs>

      <MediaPickerModal
        open={isMediaOpen}
        onOpenChange={setIsMediaOpen}
        onSelect={(url) => {
          if (url && onMediaPicked) onMediaPicked(url);
        }}
      />
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px]">{label}</Label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 text-xs"
      />
    </div>
  );
}
