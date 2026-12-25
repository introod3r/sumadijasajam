import React, { useState } from "react";
import { 
  AnyVisualBlock, 
  VisualBlockStyle,
  FeatureItem,
  FaqItem,
  StatItem
} from "@/lib/cms/visualBlocks";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Sparkles,
  GripVertical
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";

interface VisualInspectorProps {
  block: AnyVisualBlock | null;
  onUpdateBlock: (updated: AnyVisualBlock) => void;
  onClose: () => void;
}

export function VisualInspector({ block, onUpdateBlock, onClose }: VisualInspectorProps) {
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<string>("imageUrl");

  if (!block) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <Paintbrush className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p className="text-xs font-medium">Nijedan element nije izabran.</p>
        <p className="text-[11px] mt-1">Kliknite na bilo koji blok na radnom platnu da otvorite njegova podešavanja.</p>
      </div>
    );
  }

  const updateContent = (partial: any) => {
    onUpdateBlock({
      ...block,
      ...partial,
    });
  };

  const updateStyle = (stylePartial: Partial<VisualBlockStyle>) => {
    onUpdateBlock({
      ...block,
      style: {
        ...block.style,
        ...stylePartial,
      },
    });
  };

  const openMedia = (targetField: string) => {
    setMediaTarget(targetField);
    setIsMediaOpen(true);
  };

  const handleMediaSelect = (url: string) => {
    updateContent({ [mediaTarget]: url });
  };

  return (
    <div className="flex flex-col h-full bg-background border-r">
      {/* Inspector Header */}
      <div className="p-3.5 border-b bg-muted/40 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Uređivanje bloka
          </span>
          <h3 className="text-xs font-bold text-foreground capitalize">
            {block.type} sekcija
          </h3>
        </div>
        <span className="text-[10px] bg-primary/10 text-primary font-mono px-2 py-0.5 rounded">
          {block.id.split("-").slice(-1)}
        </span>
      </div>

      {/* Tabs: Sadržaj / Stil / Napredno */}
      <Tabs defaultValue="content" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start rounded-none border-b h-10 p-0 bg-muted/20">
          <TabsTrigger value="content" className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5">
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            Sadržaj
          </TabsTrigger>
          <TabsTrigger value="style" className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5">
            <Paintbrush className="h-3.5 w-3.5 mr-1.5" />
            Stil (CSS)
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex-1 rounded-none text-xs data-[state=active]:bg-background border-b-2 border-transparent data-[state=active]:border-primary py-2.5">
            <Settings className="h-3.5 w-3.5 mr-1.5" />
            Napredno
          </TabsTrigger>
        </TabsList>

        {/* 1. CONTENT TAB */}
        <TabsContent value="content" className="flex-1 overflow-y-auto p-4 space-y-4 m-0">
          {/* HERO */}
          {block.type === "hero" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Bedž oznaka (gore)</Label>
                <Input
                  value={block.badge || ""}
                  onChange={(e) => updateContent({ badge: e.target.value })}
                  placeholder="Npr: Sajamska sezona 2026"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Glavni naslov</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  placeholder="Glavni naslov na baneru"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Podnaslov / Opis</Label>
                <Textarea
                  value={block.subtitle || ""}
                  onChange={(e) => updateContent({ subtitle: e.target.value })}
                  placeholder="Detaljniji opis na baneru"
                  className="text-xs h-20"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Slika u pozadini</Label>
                <div className="flex gap-2">
                  <Input
                    value={block.imageUrl || ""}
                    onChange={(e) => updateContent({ imageUrl: e.target.value })}
                    placeholder="/src/assets/hero-venue.jpg"
                    className="h-8 text-xs"
                  />
                  <Button type="button" size="sm" variant="outline" className="h-8 px-2" onClick={() => openMedia("imageUrl")}>
                    <FolderOpen className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <Label>Zatamnjenje pozadine</Label>
                  <span className="font-mono text-muted-foreground">{block.overlayOpacity || 75}%</span>
                </div>
                <Slider
                  min={0}
                  max={100}
                  step={5}
                  value={[block.overlayOpacity || 75]}
                  onValueChange={([val]) => updateContent({ overlayOpacity: val })}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                <div className="space-y-1">
                  <Label className="text-[10px]">Glavno dugme: Tekst</Label>
                  <Input
                    value={block.primaryButtonText || ""}
                    onChange={(e) => updateContent({ primaryButtonText: e.target.value })}
                    placeholder="Prijava"
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Glavno dugme: Link</Label>
                  <Input
                    value={block.primaryButtonUrl || ""}
                    onChange={(e) => updateContent({ primaryButtonUrl: e.target.value })}
                    placeholder="/izlagaci/prijava"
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
                <Label className="text-[11px]">Mala nad-oznaka (Eyebrow)</Label>
                <Input
                  value={block.eyebrow || ""}
                  onChange={(e) => updateContent({ eyebrow: e.target.value })}
                  placeholder="Npr: O nama"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Tekst naslova</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  placeholder="Glavni naslov"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Podnaslov</Label>
                <Textarea
                  value={block.subtitle || ""}
                  onChange={(e) => updateContent({ subtitle: e.target.value })}
                  placeholder="Kratko objašnjenje ispod naslova"
                  className="text-xs h-16"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Nivo naslova (HTML Tag)</Label>
                <Select value={block.level} onValueChange={(val: any) => updateContent({ level: val })}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h1">H1 (Glavni naslov stranice)</SelectItem>
                    <SelectItem value="h2">H2 (Naslov sekcije)</SelectItem>
                    <SelectItem value="h3">H3 (Podnaslov)</SelectItem>
                    <SelectItem value="h4">H4 (Manji naslov)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* RICH TEXT */}
          {block.type === "richText" && (
            <div className="space-y-2">
              <Label className="text-[11px]">HTML / Tekst sadržaj</Label>
              <Textarea
                value={block.contentHtml}
                onChange={(e) => updateContent({ contentHtml: e.target.value })}
                placeholder="Unesite pasuse ili formatirani tekst..."
                className="text-xs h-48 font-mono"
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
                  placeholder="Npr: Naše Usluge"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Broj kolona</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[2, 3, 4].map((col) => (
                    <Button
                      key={col}
                      type="button"
                      size="sm"
                      variant={block.columns === col ? "default" : "outline"}
                      className="h-7 text-xs"
                      onClick={() => updateContent({ columns: col as any })}
                    >
                      {col} Kolone
                    </Button>
                  ))}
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
                      const newItem: FeatureItem = {
                        id: `feat-${Date.now()}`,
                        iconName: "Sparkles",
                        title: "Nova stavka",
                        description: "Kratak opis stavke.",
                      };
                      updateContent({ items: [...block.items, newItem] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>

                <div className="space-y-2">
                  {block.items.map((item, idx) => (
                    <div key={item.id} className="p-2.5 rounded border bg-muted/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-muted-foreground">#{idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            const filtered = block.items.filter((_, i) => i !== idx);
                            updateContent({ items: filtered });
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <Input
                        value={item.title}
                        onChange={(e) => {
                          const updated = [...block.items];
                          updated[idx].title = e.target.value;
                          updateContent({ items: updated });
                        }}
                        placeholder="Naslov"
                        className="h-7 text-xs"
                      />
                      <Textarea
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...block.items];
                          updated[idx].description = e.target.value;
                          updateContent({ items: updated });
                        }}
                        placeholder="Opis"
                        className="text-xs h-12"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* CTA BANNER */}
          {block.type === "ctaBanner" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Bedž oznaka</Label>
                <Input
                  value={block.badge || ""}
                  onChange={(e) => updateContent({ badge: e.target.value })}
                  placeholder="Npr: Akcija"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px] font-semibold">Naslov banera</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  placeholder="Glavni tekst akcije"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Opis</Label>
                <Textarea
                  value={block.description}
                  onChange={(e) => updateContent({ description: e.target.value })}
                  placeholder="Detaljnije pojašnjenje akcije..."
                  className="text-xs h-16"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                <div className="space-y-1">
                  <Label className="text-[10px]">Dugme tekst</Label>
                  <Input
                    value={block.buttonText}
                    onChange={(e) => updateContent({ buttonText: e.target.value })}
                    placeholder="Saznaj više"
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px]">Dugme link</Label>
                  <Input
                    value={block.buttonUrl}
                    onChange={(e) => updateContent({ buttonUrl: e.target.value })}
                    placeholder="/kontakt"
                    className="h-7 text-xs"
                  />
                </div>
              </div>
            </>
          )}

          {/* FAQ ACCORDION */}
          {block.type === "faqAccordion" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Naslov harmonike</Label>
                <Input
                  value={block.title || ""}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  placeholder="Često Postavljana Pitanja"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-semibold">Pitanja i odgovori ({block.items.length})</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 text-[10px] px-2"
                    onClick={() => {
                      const newFaq: FaqItem = {
                        id: `faq-${Date.now()}`,
                        question: "Novo pitanje?",
                        answer: "Odgovor na postavljeno pitanje...",
                      };
                      updateContent({ items: [...block.items, newFaq] });
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" /> Dodaj
                  </Button>
                </div>

                <div className="space-y-2">
                  {block.items.map((item, idx) => (
                    <div key={item.id} className="p-2.5 rounded border bg-muted/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-muted-foreground">Pitanje #{idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            const filtered = block.items.filter((_, i) => i !== idx);
                            updateContent({ items: filtered });
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <Input
                        value={item.question}
                        onChange={(e) => {
                          const updated = [...block.items];
                          updated[idx].question = e.target.value;
                          updateContent({ items: updated });
                        }}
                        placeholder="Pitanje"
                        className="h-7 text-xs font-semibold"
                      />
                      <Textarea
                        value={item.answer}
                        onChange={(e) => {
                          const updated = [...block.items];
                          updated[idx].answer = e.target.value;
                          updateContent({ items: updated });
                        }}
                        placeholder="Odgovor"
                        className="text-xs h-16"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* STATS COUNTER */}
          {block.type === "statsCounter" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-[11px] font-semibold">Brojači ({block.items.length})</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-6 text-[10px] px-2"
                  onClick={() => {
                    const newStat: StatItem = {
                      id: `stat-${Date.now()}`,
                      value: "100+",
                      label: "Novi Podatak",
                      suffix: "",
                    };
                    updateContent({ items: [...block.items, newStat] });
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" /> Dodaj
                </Button>
              </div>

              {block.items.map((stat, idx) => (
                <div key={stat.id} className="p-2.5 rounded border bg-muted/20 grid grid-cols-3 gap-2 items-center">
                  <Input
                    value={stat.value}
                    onChange={(e) => {
                      const updated = [...block.items];
                      updated[idx].value = e.target.value;
                      updateContent({ items: updated });
                    }}
                    placeholder="Vrednost"
                    className="h-7 text-xs font-bold font-mono"
                  />
                  <Input
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...block.items];
                      updated[idx].label = e.target.value;
                      updateContent({ items: updated });
                    }}
                    placeholder="Naziv"
                    className="h-7 text-xs col-span-2"
                  />
                </div>
              ))}
            </div>
          )}

          {/* IMAGE */}
          {block.type === "image" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">URL Slike</Label>
                <div className="flex gap-2">
                  <Input
                    value={block.imageUrl}
                    onChange={(e) => updateContent({ imageUrl: e.target.value })}
                    placeholder="/src/assets/..."
                    className="h-8 text-xs"
                  />
                  <Button type="button" size="sm" variant="outline" className="h-8 px-2" onClick={() => openMedia("imageUrl")}>
                    <FolderOpen className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Tekstualni opis (Alt Text)</Label>
                <Input
                  value={block.altText || ""}
                  onChange={(e) => updateContent({ altText: e.target.value })}
                  placeholder="Opis slike za pristupačnost"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Proporcija (Aspect Ratio)</Label>
                <Select value={block.aspectRatio || "16/9"} onValueChange={(val: any) => updateContent({ aspectRatio: val })}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Automatski (Original)</SelectItem>
                    <SelectItem value="16/9">16:9 (Položeno - Standard)</SelectItem>
                    <SelectItem value="4/3">4:3 (Klasično)</SelectItem>
                    <SelectItem value="1/1">1:1 (Kvadratno)</SelectItem>
                    <SelectItem value="21/9">21:9 (Panorama)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* CONTACT CARD */}
          {block.type === "contactCard" && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[11px]">Naslov</Label>
                <Input
                  value={block.title}
                  onChange={(e) => updateContent({ title: e.target.value })}
                  placeholder="Kontakt podaci"
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Telefon</Label>
                <Input
                  value={block.phone || ""}
                  onChange={(e) => updateContent({ phone: e.target.value })}
                  placeholder="+381 34 ..."
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Email</Label>
                <Input
                  value={block.email || ""}
                  onChange={(e) => updateContent({ email: e.target.value })}
                  placeholder="info@..."
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[11px]">Adresa</Label>
                <Input
                  value={block.address || ""}
                  onChange={(e) => updateContent({ address: e.target.value })}
                  placeholder="Save Kovačevića bb..."
                  className="h-8 text-xs"
                />
              </div>
            </>
          )}
        </TabsContent>

        {/* 2. STYLE TAB (TAILWIND CONTROLS) */}
        <TabsContent value="style" className="flex-1 overflow-y-auto p-4 space-y-4 m-0">
          {/* Background Theme */}
          <div className="space-y-1.5">
            <Label className="text-[11px] font-semibold">Pozadina sekcije (Tailwind)</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: "Bela", val: "white", bg: "bg-white text-foreground" },
                { label: "Siva", val: "surface", bg: "bg-neutral-100 text-foreground" },
                { label: "Zelena", val: "primary", bg: "bg-emerald-800 text-white" },
                { label: "Tamna", val: "dark", bg: "bg-neutral-900 text-white" },
                { label: "Providna", val: "transparent", bg: "bg-transparent border" },
                { label: "Gradijent", val: "gradient", bg: "bg-gradient-to-r from-emerald-900 to-teal-800 text-white" },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => updateStyle({ bgTheme: item.val as any })}
                  className={`p-2 rounded text-[11px] font-medium border text-center transition-all cursor-pointer ${
                    block.style.bgTheme === item.val ? "ring-2 ring-primary border-primary shadow-sm font-bold" : "opacity-80 hover:opacity-100"
                  } ${item.bg}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vertical Padding */}
          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Vertikalni razmak (Padding Y)</Label>
            <Select value={block.style.paddingY || "py-14"} onValueChange={(val: any) => updateStyle({ paddingY: val })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="py-4">Kompaktan (py-4)</SelectItem>
                <SelectItem value="py-8">Mali (py-8)</SelectItem>
                <SelectItem value="py-14">Standardan (py-14 - Preporučeno)</SelectItem>
                <SelectItem value="py-20">Veliki (py-20)</SelectItem>
                <SelectItem value="py-28">Ekstra veliki (py-28)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Container Width */}
          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Širina kontejnera (Max-Width)</Label>
            <Select value={block.style.containerWidth || "max-w-7xl"} onValueChange={(val: any) => updateStyle({ containerWidth: val })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="max-w-3xl">Uzak kontejner (max-w-3xl / 768px)</SelectItem>
                <SelectItem value="max-w-5xl">Srednji kontejner (max-w-5xl / 1024px)</SelectItem>
                <SelectItem value="max-w-7xl">Standardni (max-w-7xl / 1280px)</SelectItem>
                <SelectItem value="w-full">Puna širina (100% Full Width)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Text Alignment */}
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

          {/* Border Radius */}
          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Zaobljenost elemenata (Radius)</Label>
            <Select value={block.style.borderRadius || "rounded-lg"} onValueChange={(val: any) => updateStyle({ borderRadius: val })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rounded-none">Oštro (0px)</SelectItem>
                <SelectItem value="rounded-lg">Standardno zaobljeno (8px)</SelectItem>
                <SelectItem value="rounded-2xl">Moderno zaobljeno (16px)</SelectItem>
                <SelectItem value="rounded-3xl">Pill / Ekstra zaobljeno (24px)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Shadow */}
          <div className="space-y-1.5 pt-2 border-t">
            <Label className="text-[11px] font-semibold">Senka kartica (Box Shadow)</Label>
            <Select value={block.style.cardShadow || "shadow-none"} onValueChange={(val: any) => updateStyle({ cardShadow: val })}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="shadow-none">Bez senke (Flat)</SelectItem>
                <SelectItem value="shadow-sm">Mala senka (shadow-sm)</SelectItem>
                <SelectItem value="shadow-md">Srednja senka (shadow-md)</SelectItem>
                <SelectItem value="shadow-xl">Duboka senka (shadow-xl)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>

        {/* 3. ADVANCED TAB */}
        <TabsContent value="advanced" className="flex-1 overflow-y-auto p-4 space-y-4 m-0">
          <div className="space-y-2">
            <Label className="text-[11px] font-semibold">Prilagođene Tailwind CSS Klase</Label>
            <Input
              value={block.style.customClasses || ""}
              onChange={(e) => updateStyle({ customClasses: e.target.value })}
              placeholder="npr: border-t-2 border-accent tracking-wide"
              className="h-8 text-xs font-mono"
            />
            <p className="text-[10px] text-muted-foreground">
              Možete uneti bilo koje Tailwind utility klase koje će se direktno dodati na ovaj blok.
            </p>
          </div>

          <div className="pt-2 border-t space-y-2">
            <Label className="text-[11px] font-semibold">ID Bloka (za sidro/link)</Label>
            <Input
              value={block.id}
              disabled
              className="h-7 text-xs font-mono bg-muted"
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={isMediaOpen}
        onOpenChange={setIsMediaOpen}
        onSelect={handleMediaSelect}
      />
    </div>
  );
}
