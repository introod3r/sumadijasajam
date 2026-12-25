import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { 
  getPromoMaterialById, 
  appendFilesToPromoMaterial, 
  ExhibitorPromoMaterial, 
  PromoFileMeta 
} from "@/lib/api/exhibitorPromoMaterials";
import { uploadMedia } from "@/lib/api/storage";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  Sparkles, 
  Building2, 
  FolderCheck, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  Eye, 
  Image as ImageIcon, 
  FileText, 
  UploadCloud, 
  Globe, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Share2, 
  ArrowLeft,
  Loader2,
  Calendar,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/izlagaci/dashboard/$id")({
  loader: async ({ params }) => {
    const data = await getPromoMaterialById(params.id);
    return { material: data, id: params.id };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.material?.company_name || "Izlagač";
    return {
      meta: [
        { title: `Izlagački Dashboard — ${name} | Šumadija sajam` },
        { name: "description", content: `Status i pregled poslatih promotivnih materijala za ${name}.` }
      ],
    };
  },
  component: ExhibitorDashboardPage,
});

const STATUS_MAP = {
  NEW: { label: "Primljeno", color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30", step: 1 },
  IN_REVIEW: { label: "U obradi PR tima", color: "text-amber-600 bg-amber-500/10 border-amber-500/30", step: 2 },
  DOWNLOADED: { label: "Priprema za katalog / objave", color: "text-sky-600 bg-sky-500/10 border-sky-500/30", step: 3 },
  PUBLISHED: { label: "Objavljeno na mrežama", color: "text-purple-600 bg-purple-500/10 border-purple-500/30", step: 4 },
  ARCHIVED: { label: "Arhivirano", color: "text-slate-600 bg-slate-500/10 border-slate-500/30", step: 4 },
};

function ExhibitorDashboardPage() {
  const { material: initialMaterial, id } = Route.useLoaderData();
  const [material, setMaterial] = useState<ExhibitorPromoMaterial | null>(initialMaterial);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Lightbox Modal for Images
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Append Files Modal
  const [isAddFilesOpen, setIsAddFilesOpen] = useState(false);
  const [newSocialFiles, setNewSocialFiles] = useState<File[]>([]);
  const [newCatalogFiles, setNewCatalogFiles] = useState<File[]>([]);
  const [isUploadingMore, setIsUploadingMore] = useState(false);

  useEffect(() => {
    if (initialMaterial) setMaterial(initialMaterial);
  }, [initialMaterial]);

  if (!material) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-4">
        <div className="h-16 w-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold font-display text-foreground">Prijava nije pronađena</h1>
        <p className="text-muted-foreground text-sm max-w-md">
          Nismo uspeli da pronađemo izlagačke materijale pod ovim identifikatorom. Molimo proverite link ili pošaljite novu prijavu.
        </p>
        <Button asChild variant="outline" className="rounded-xl">
          <Link to="/izlagaci/promo-materijali">Pošaljite materijale</Link>
        </Button>
      </div>
    );
  }

  const currentStatus = STATUS_MAP[material.status as keyof typeof STATUS_MAP] || STATUS_MAP.NEW;
  const totalFiles = (material.logo_file ? 1 : 0) + (material.social_media_files?.length || 0) + (material.catalog_files?.length || 0);

  const copyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success("Link ovog dashboarda je kopiran u clipboard!");
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const copyDescription = () => {
    if (!material.description) return;
    navigator.clipboard.writeText(material.description);
    setCopiedText(true);
    toast.success("Tekst opisa je kopiran!");
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleUploadAdditional = async () => {
    if (newSocialFiles.length === 0 && newCatalogFiles.length === 0) {
      toast.error("Izaberite bar jedan fajl za dopunu");
      return;
    }

    setIsUploadingMore(true);
    try {
      const folder = material.minio_folder;
      
      const uploadedSocial: PromoFileMeta[] = [];
      for (const file of newSocialFiles) {
        const res = await uploadMedia(file, folder);
        if (res.data) {
          uploadedSocial.push({
            url: res.data.url,
            name: file.name,
            size: file.size,
            type: file.type,
            category: "social",
            uploaded_at: new Date().toISOString()
          });
        }
      }

      const uploadedCatalog: PromoFileMeta[] = [];
      for (const file of newCatalogFiles) {
        const res = await uploadMedia(file, folder);
        if (res.data) {
          uploadedCatalog.push({
            url: res.data.url,
            name: file.name,
            size: file.size,
            type: file.type,
            category: "catalog",
            uploaded_at: new Date().toISOString()
          });
        }
      }

      const result = await appendFilesToPromoMaterial(material.id, {
        social_files: uploadedSocial,
        catalog_files: uploadedCatalog,
      });

      if (result.success && result.data) {
        setMaterial(result.data);
        setIsAddFilesOpen(false);
        setNewSocialFiles([]);
        setNewCatalogFiles([]);
        toast.success("Dodatni fajlovi su uspešno uskladišteni na MinIO!");
      } else {
        throw new Error(result.error?.message || "Greška pri čuvanju");
      }
    } catch (err: any) {
      toast.error("Greška pri uploadu: " + err.message);
    } finally {
      setIsUploadingMore(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Top Banner */}
      <div className="border-b bg-card/60 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
              <Link to="/izlagaci/promo-materijali">
                <ArrowLeft className="h-4 w-4" />
                Vodič za izlagače
              </Link>
            </Button>
            <span className="text-muted-foreground/40">/</span>
            <Badge variant="secondary" className="font-mono text-[11px] bg-accent/10 text-accent border-accent/20">
              Izlagački Portal
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={copyShareLink} variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-semibold rounded-xl">
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5 text-accent" />}
              {copiedLink ? "Kopirano!" : "Podeli link dashboarda"}
            </Button>
            <Button onClick={() => setIsAddFilesOpen(true)} size="sm" className="h-9 gap-1.5 text-xs font-bold rounded-xl shadow-xs">
              <UploadCloud className="h-3.5 w-3.5" />
              Dopuni materijale
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Company Header Card */}
        <div className="rounded-3xl border bg-card p-6 md:p-8 shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-start gap-4 relative z-10">
            <div className="h-16 w-16 md:h-20 md:md-20 rounded-2xl bg-surface border flex items-center justify-center p-2 shadow-xs shrink-0 bg-white">
              {material.logo_file?.url ? (
                <img 
                  src={material.logo_file.url} 
                  alt="Logo" 
                  className="max-h-full max-w-full object-contain cursor-pointer"
                  onClick={() => setPreviewImage({ url: material.logo_file!.url, title: "Zvanični logotip" })}
                />
              ) : (
                <Building2 className="h-8 w-8 text-accent" />
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-foreground">
                  {material.company_name}
                </h1>
                <Badge variant="outline" className={`font-bold text-xs uppercase px-2.5 py-0.5 rounded-full border ${currentStatus.color}`}>
                  {currentStatus.label}
                </Badge>
              </div>

              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                {material.event_name && (
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-accent" />
                    {material.event_name}
                  </span>
                )}
                {material.pib && (
                  <span>PIB: <strong className="font-mono text-foreground">{material.pib}</strong></span>
                )}
                <span>Datum prijave: <strong className="text-foreground">{new Date(material.created_at).toLocaleDateString("sr-RS")}</strong></span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono pt-1">
                <FolderCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>MinIO S3 Folder: <strong className="text-foreground">{material.minio_folder}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 pt-4 md:pt-0 gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">Ukupno uskladišteno:</span>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-extrabold text-foreground">{totalFiles}</span>
              <span className="text-xs font-semibold text-muted-foreground">fajla</span>
            </div>
          </div>
        </div>

        {/* Progress Step Indicator */}
        <div className="rounded-2xl border bg-card p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            Status obrade materijala
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
              currentStatus.step >= 1 ? "bg-emerald-500/5 border-emerald-500/30 text-foreground" : "bg-muted/20 text-muted-foreground"
            }`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                currentStatus.step >= 1 ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground"
              }`}>1</div>
              <div className="text-xs">
                <p className="font-bold">Materijali primljeni</p>
                <p className="text-muted-foreground mt-0.5">Uskladišteni na MinIO</p>
              </div>
            </div>

            <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
              currentStatus.step >= 2 ? "bg-amber-500/5 border-amber-500/30 text-foreground" : "bg-muted/20 text-muted-foreground"
            }`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                currentStatus.step >= 2 ? "bg-amber-500 text-white" : "bg-muted text-muted-foreground"
              }`}>2</div>
              <div className="text-xs">
                <p className="font-bold">Provera PR tima</p>
                <p className="text-muted-foreground mt-0.5">Tehnička priprema</p>
              </div>
            </div>

            <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
              currentStatus.step >= 3 ? "bg-sky-500/5 border-sky-500/30 text-foreground" : "bg-muted/20 text-muted-foreground"
            }`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                currentStatus.step >= 3 ? "bg-sky-500 text-white" : "bg-muted text-muted-foreground"
              }`}>3</div>
              <div className="text-xs">
                <p className="font-bold">Katalog i društvene mreže</p>
                <p className="text-muted-foreground mt-0.5">Uvršteno u program</p>
              </div>
            </div>

            <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
              currentStatus.step >= 4 ? "bg-purple-500/5 border-purple-500/30 text-foreground" : "bg-muted/20 text-muted-foreground"
            }`}>
              <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                currentStatus.step >= 4 ? "bg-purple-500 text-white" : "bg-muted text-muted-foreground"
              }`}>4</div>
              <div className="text-xs">
                <p className="font-bold">Objavljeno i promovisano</p>
                <p className="text-muted-foreground mt-0.5">Instagram, FB, Katalog</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Uploaded Media & Files */}
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b pb-3">
            <div>
              <h2 className="text-xl font-bold font-display text-foreground flex items-center gap-2">
                <Layers className="h-5 w-5 text-accent" />
                Pregled i preuzimanje poslatih materijala
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Kliknite na sliku za uvećani prikaz ili na dugme za preuzimanje.
              </p>
            </div>
            <Button onClick={() => setIsAddFilesOpen(true)} variant="outline" size="sm" className="gap-1.5 text-xs rounded-xl">
              <UploadCloud className="h-4 w-4 text-accent" />
              Pošalji dopunske fajlove
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 1. Logotip Card */}
            <div className="rounded-2xl border bg-card p-5 space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-foreground flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    Zvanični Logotip
                  </span>
                  <Badge variant="secondary" className="text-[10px]">HD / Vektor</Badge>
                </div>

                {material.logo_file ? (
                  <div className="space-y-3 pt-2">
                    <div 
                      onClick={() => setPreviewImage({ url: material.logo_file!.url, title: "Zvanični logotip kompanije" })}
                      className="h-44 rounded-xl border bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] flex items-center justify-center p-4 cursor-pointer group relative overflow-hidden"
                    >
                      <img 
                        src={material.logo_file.url} 
                        alt="Logotip" 
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200" 
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1.5 text-xs font-semibold">
                        <Eye className="h-4 w-4" /> Uvećaj prikaz
                      </div>
                    </div>

                    <div className="text-xs space-y-1">
                      <p className="font-bold truncate text-foreground">{material.logo_file.name}</p>
                      <p className="text-muted-foreground">Veličina: {(material.logo_file.size / 1024).toFixed(1)} KB</p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Button asChild size="sm" className="flex-1 text-xs gap-1.5 rounded-xl font-bold">
                        <a href={material.logo_file.url} target="_blank" rel="noreferrer" download>
                          <Download className="h-3.5 w-3.5" />
                          Preuzmi fajl
                        </a>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          navigator.clipboard.writeText(material.logo_file!.url);
                          toast.success("Direktan link kopiran!");
                        }}
                        className="text-xs rounded-xl"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-muted-foreground text-xs bg-surface rounded-xl border border-dashed">
                    Logotip nije priložen.
                  </div>
                )}
              </div>
            </div>

            {/* 2. Slike za Društvene Mreže */}
            <div className="rounded-2xl border bg-card p-5 space-y-4 flex flex-col justify-between shadow-xs lg:col-span-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-foreground flex items-center gap-2">
                    <Instagram className="h-4 w-4 text-rose-500" />
                    Fotografije za objave na mrežama ({material.social_media_files?.length || 0})
                  </span>
                  <Badge variant="secondary" className="text-[10px]">Galerija</Badge>
                </div>

                {material.social_media_files && material.social_media_files.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {material.social_media_files.map((file, idx) => (
                      <div key={idx} className="rounded-xl border bg-surface p-2 space-y-2 group relative overflow-hidden">
                        <div 
                          onClick={() => setPreviewImage({ url: file.url, title: file.name })}
                          className="h-28 rounded-lg overflow-hidden bg-muted flex items-center justify-center cursor-pointer relative"
                        >
                          {file.url ? (
                            <img src={file.url} alt={file.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                          ) : (
                            <ImageIcon className="h-6 w-6 text-muted-foreground" />
                          )}
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <Eye className="h-5 w-5" />
                          </div>
                        </div>

                        <div className="text-[11px] truncate">
                          <p className="font-semibold truncate text-foreground" title={file.name}>{file.name}</p>
                          <p className="text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>

                        <Button asChild size="sm" variant="outline" className="w-full h-7 text-[11px] gap-1 rounded-lg">
                          <a href={file.url} target="_blank" rel="noreferrer" download>
                            <Download className="h-3 w-3" />
                            Preuzmi
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center text-muted-foreground text-xs bg-surface rounded-xl border border-dashed">
                    Nema priloženih fotografija za društvene mreže.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Katalog & Dokumenti */}
          <div className="rounded-2xl border bg-card p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-sky-600" />
                Materijali za sajamski katalog i štampu ({material.catalog_files?.length || 0})
              </span>
              <Badge variant="secondary" className="text-[10px]">PDF / Dokumenti</Badge>
            </div>

            {material.catalog_files && material.catalog_files.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {material.catalog_files.map((file, idx) => (
                  <div key={idx} className="rounded-xl border bg-surface p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate min-w-0">
                      <div className="h-10 w-10 rounded-lg bg-sky-500/10 text-sky-600 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="truncate text-xs">
                        <p className="font-bold truncate text-foreground" title={file.name}>{file.name}</p>
                        <p className="text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="h-8 gap-1 text-xs rounded-lg shrink-0">
                      <a href={file.url} target="_blank" rel="noreferrer" download>
                        <Download className="h-3.5 w-3.5" />
                        Preuzmi
                      </a>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground text-xs bg-surface rounded-xl border border-dashed">
                Nema priloženih fajlova za katalog.
              </div>
            )}
          </div>
        </div>

        {/* Section: Company Text & Profile Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Text Description for Posts */}
          <div className="rounded-2xl border bg-card p-6 space-y-3 lg:col-span-2 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Globe className="h-4 w-4 text-accent" />
                Tekst za objavu na mrežama i u katalogu
              </h3>
              {material.description && (
                <Button onClick={copyDescription} variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  {copiedText ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedText ? "Kopirano!" : "Kopiraj tekst"}
                </Button>
              )}
            </div>

            {material.description ? (
              <div className="rounded-xl border bg-surface p-4 text-sm whitespace-pre-wrap text-foreground/90 leading-relaxed font-sans">
                {material.description}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic bg-surface p-4 rounded-xl border">
                Tekstualni opis nije unet.
              </p>
            )}
          </div>

          {/* Contact & Social Links */}
          <div className="rounded-2xl border bg-card p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-sm text-foreground">Kontakt podaci & Mreže</h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4 text-accent shrink-0" />
                <span className="truncate">Osoba: <strong className="text-foreground">{material.contact_person}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 text-accent shrink-0" />
                <a href={`mailto:${material.email}`} className="text-accent underline truncate">{material.email}</a>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 text-accent shrink-0" />
                <a href={`tel:${material.phone}`} className="text-accent underline truncate">{material.phone}</a>
              </div>
            </div>

            <div className="border-t pt-3 space-y-2 text-xs">
              {material.website && (
                <a href={material.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-foreground/80 hover:text-accent truncate">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="truncate">{material.website}</span>
                </a>
              )}
              {material.social_instagram && (
                <div className="flex items-center gap-2 text-rose-500">
                  <Instagram className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{material.social_instagram}</span>
                </div>
              )}
              {material.social_facebook && (
                <div className="flex items-center gap-2 text-blue-600">
                  <Facebook className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{material.social_facebook}</span>
                </div>
              )}
              {material.social_linkedin && (
                <div className="flex items-center gap-2 text-sky-600">
                  <Linkedin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{material.social_linkedin}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Support Banner */}
        <div className="rounded-2xl border bg-accent/5 border-accent/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-bold text-sm text-foreground">Potrebna vam je izmena ili imate dodatnih pitanja?</h4>
            <p className="text-xs text-muted-foreground">
              Naša PR i marketing služba vam stoji na raspolaganju svakog radnog dana od 08:00 do 16:00.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" asChild className="rounded-xl text-xs">
              <a href="tel:+38134503500">
                <Phone className="h-3.5 w-3.5 mr-1" /> +381 34 503 500
              </a>
            </Button>
            <Button size="sm" asChild className="rounded-xl text-xs font-bold">
              <a href="mailto:info@sumadijasajam.rs">
                <Mail className="h-3.5 w-3.5 mr-1" /> Pišite nam
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Lightbox Preview Modal */}
      {previewImage && (
        <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
          <DialogContent className="max-w-4xl p-2 bg-black/95 border-neutral-800 text-white">
            <div className="p-4 flex items-center justify-between border-b border-neutral-800">
              <DialogTitle className="text-sm font-bold truncate text-white">{previewImage.title}</DialogTitle>
              <Button asChild size="sm" variant="secondary" className="h-8 text-xs gap-1.5">
                <a href={previewImage.url} target="_blank" rel="noreferrer" download>
                  <Download className="h-3.5 w-3.5" /> Preuzmi original
                </a>
              </Button>
            </div>
            <div className="flex items-center justify-center p-4 min-h-[300px] max-h-[75vh]">
              <img 
                src={previewImage.url} 
                alt="Preview" 
                className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl" 
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Append More Files Modal */}
      <Dialog open={isAddFilesOpen} onOpenChange={setIsAddFilesOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold font-display">Dopuna materijala</DialogTitle>
            <DialogDescription className="text-xs">
              Novi fajlovi će biti automatski dodati u vaš MinIO folder: <strong>{material.minio_folder}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Slike */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground block">
                Dodajte nove fotografije za društvene mreže
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files) setNewSocialFiles(Array.from(e.target.files));
                }}
                className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90"
              />
              {newSocialFiles.length > 0 && (
                <p className="text-[11px] text-emerald-600 font-medium">Izabrano: {newSocialFiles.length} slika</p>
              )}
            </div>

            {/* Katalog */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-foreground block">
                Dodajte novi katalog ili promo PDF/ZIP
              </label>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.zip,.rar"
                onChange={(e) => {
                  if (e.target.files) setNewCatalogFiles(Array.from(e.target.files));
                }}
                className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-accent file:text-accent-foreground hover:file:bg-accent/90"
              />
              {newCatalogFiles.length > 0 && (
                <p className="text-[11px] text-emerald-600 font-medium">Izabrano: {newCatalogFiles.length} dokumenata</p>
              )}
            </div>
          </div>

          <DialogFooter className="border-t pt-3">
            <Button variant="outline" onClick={() => setIsAddFilesOpen(false)}>
              Otkaži
            </Button>
            <Button 
              onClick={handleUploadAdditional} 
              disabled={isUploadingMore || (newSocialFiles.length === 0 && newCatalogFiles.length === 0)}
              className="gap-1.5 font-bold"
            >
              {isUploadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Skladištenje na MinIO...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Pošalji dopunu
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
