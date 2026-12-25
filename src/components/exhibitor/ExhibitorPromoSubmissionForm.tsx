import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  UploadCloud, 
  CheckCircle2, 
  Image as ImageIcon, 
  FileText, 
  Trash2, 
  Globe, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Building2, 
  Sparkles, 
  FolderCheck,
  Send,
  Loader2,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { uploadMedia } from "@/lib/api/storage";
import { getEvents } from "@/lib/api/events";
import { 
  submitPromoMaterials, 
  sanitizeFolderName, 
  PromoFileMeta 
} from "@/lib/api/exhibitorPromoMaterials";

interface EventOption {
  id: string;
  title: string;
}

export function ExhibitorPromoSubmissionForm({ defaultEventId }: { defaultEventId?: string }) {
  // Form State
  const [companyName, setCompanyName] = useState("");
  const [pib, setPib] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventId, setEventId] = useState(defaultEventId || "");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [linkedin, setLinkedin] = useState("");

  // Events list
  const [events, setEvents] = useState<EventOption[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);

  // Files State
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [socialFiles, setSocialFiles] = useState<File[]>([]);
  const [catalogFiles, setCatalogFiles] = useState<File[]>([]);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);

  // Computed MinIO folder
  const minioFolder = `izlagaci-materijali/${sanitizeFolderName(companyName || "izlagac")}`;

  useEffect(() => {
    async function fetchEvents() {
      try {
        const data = await getEvents("sr-Latn");
        if (data && data.length > 0) {
          const mapped: EventOption[] = data.map((ev) => ({
            id: ev.id,
            title: ev.title,
          }));
          setEvents(mapped);
          if (!eventId && mapped.length > 0) {
            setEventId(mapped[0].id);
          }
        }
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setIsLoadingEvents(false);
      }
    }
    fetchEvents();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      if (file.type.startsWith("image/")) {
        setLogoPreview(URL.createObjectURL(file));
      } else {
        setLogoPreview(null);
      }
    }
  };

  const handleSocialFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setSocialFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleCatalogFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setCatalogFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeSocialFile = (index: number) => {
    setSocialFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeCatalogFile = (index: number) => {
    setCatalogFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName.trim()) {
      toast.error("Unesite naziv kompanije / izlagača");
      return;
    }
    if (!contactPerson.trim()) {
      toast.error("Unesite ime kontakt osobe");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Unesite ispravnu e-mail adresu");
      return;
    }
    if (!phone.trim()) {
      toast.error("Unesite broj telefona");
      return;
    }
    if (!logoFile && socialFiles.length === 0 && catalogFiles.length === 0) {
      toast.error("Priložite bar jedan fajl (logotip, sliku ili katalog materijal)");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedEventName = events.find((ev) => ev.id === eventId)?.title || (eventId === "ostalo" ? "Ostale manifestacije / Opšti promo materijal" : "");
      const folderPath = minioFolder;

      // 1. Upload Logo
      let logoMeta: PromoFileMeta | null = null;
      if (logoFile) {
        setUploadProgressText("Skladištenje logotipa na MinIO...");
        const res = await uploadMedia(logoFile, folderPath);
        if (res.data) {
          logoMeta = {
            url: res.data.url,
            name: logoFile.name,
            size: logoFile.size,
            type: logoFile.type,
            category: "logo",
          };
        }
      }

      // 2. Upload Social Media Files
      const uploadedSocial: PromoFileMeta[] = [];
      for (let i = 0; i < socialFiles.length; i++) {
        const file = socialFiles[i];
        setUploadProgressText(`Skladištenje slike za društvene mreže (${i + 1}/${socialFiles.length})...`);
        const res = await uploadMedia(file, folderPath);
        if (res.data) {
          uploadedSocial.push({
            url: res.data.url,
            name: file.name,
            size: file.size,
            type: file.type,
            category: "social",
          });
        }
      }

      // 3. Upload Catalog / Promo Files
      const uploadedCatalog: PromoFileMeta[] = [];
      for (let i = 0; i < catalogFiles.length; i++) {
        const file = catalogFiles[i];
        setUploadProgressText(`Skladištenje promo materijala za katalog (${i + 1}/${catalogFiles.length})...`);
        const res = await uploadMedia(file, folderPath);
        if (res.data) {
          uploadedCatalog.push({
            url: res.data.url,
            name: file.name,
            size: file.size,
            type: file.type,
            category: "catalog",
          });
        }
      }

      setUploadProgressText("Čuvanje prijave i evidencije u bazi...");

      // 4. Save to Database
      const { data, error } = await submitPromoMaterials({
        company_name: companyName.trim(),
        pib: pib.trim() || undefined,
        contact_person: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        event_id: eventId || undefined,
        event_name: selectedEventName,
        description: description.trim() || undefined,
        website: website.trim() || undefined,
        social_instagram: instagram.trim() || undefined,
        social_facebook: facebook.trim() || undefined,
        social_linkedin: linkedin.trim() || undefined,
        minio_folder: folderPath,
        logo_file: logoMeta,
        social_media_files: uploadedSocial,
        catalog_files: uploadedCatalog,
      });

      if (error) {
        throw error;
      }

      setSubmittedData({
        id: data?.id,
        companyName,
        eventName: selectedEventName,
        folderPath,
        filesCount: (logoMeta ? 1 : 0) + uploadedSocial.length + uploadedCatalog.length,
      });

      setIsSuccess(true);
      toast.success("Materijali su uspešno poslati i uskladišteni!");
    } catch (err: any) {
      console.error("Error during submission:", err);
      toast.error("Došlo je do greške: " + (err.message || "Pokušajte ponovo"));
    } finally {
      setIsSubmitting(false);
      setUploadProgressText("");
    }
  };

  if (isSuccess) {
    return (
      <div className="rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 p-8 md:p-10 my-8 text-center space-y-6 shadow-sm">
        <div className="h-16 w-16 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-2 max-w-lg mx-auto">
          <h3 className="text-2xl font-bold font-display text-foreground">
            Materijali su uspešno primljeni i uskladišteni!
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Hvala vam! Vaš promotivni materijal za <strong>{submittedData?.companyName}</strong> je bezbedno sačuvan na MinIO serveru za manifestaciju <strong>{submittedData?.eventName}</strong>.
          </p>
        </div>

        <div className="bg-background/80 border rounded-xl p-4 max-w-md mx-auto text-left text-xs space-y-2 font-mono text-muted-foreground">
          <div className="flex justify-between">
            <span>📁 MinIO Folder:</span>
            <span className="font-bold text-foreground">{submittedData?.folderPath}</span>
          </div>
          <div className="flex justify-between">
            <span>📦 Ukupno fajlova:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{submittedData?.filesCount} fajla</span>
          </div>
          <div className="flex justify-between">
            <span>🕒 Status:</span>
            <span className="font-bold text-sky-600">U obradi PR službe</span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          {submittedData?.id && (
            <Button asChild size="lg" className="rounded-xl font-bold gap-2 shadow-md">
              <Link to={`/izlagaci/dashboard/${submittedData.id}` as any}>
                <Sparkles className="h-4 w-4" />
                Otvori Vaš Izlagački Dashboard
              </Link>
            </Button>
          )}
          <Button
            onClick={() => {
              setIsSuccess(false);
              setLogoFile(null);
              setLogoPreview(null);
              setSocialFiles([]);
              setCatalogFiles([]);
            }}
            variant="outline"
            className="rounded-xl"
          >
            Pošaljite novu prijavu
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card p-6 md:p-10 my-10 shadow-sm space-y-8 relative overflow-hidden">
      {/* Header Accent Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="space-y-3 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5" />
          Promo Materijali & Sajamski Katalog
        </div>
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
          Dostava materijala za društvene mreže i katalog
        </h2>
        <p className="text-muted-foreground text-sm md:text-base max-w-3xl leading-relaxed">
          Kako bismo vašu kompaniju na vreme i profesionalno predstavili na zvaničnim društvenim mrežama Šumadija sajma (Instagram, Facebook, LinkedIn) i u štampanom/digitalnom sajamskom katalogu, popunite formular i priložite vaše materijale.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
        {/* Sekcija 1: Osnovni podaci */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2 text-foreground">
            <Building2 className="h-5 w-5 text-accent" />
            1. Podaci o izlagaču i manifestaciji
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <Label htmlFor="companyName">
                Naziv kompanije / Brenda <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="companyName"
                placeholder="npr. Metalac a.d., Agromarket d.o.o."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                className="h-11"
              />
              {companyName.trim() && (
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-mono bg-muted/40 px-2 py-1 rounded w-fit">
                  <FolderCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>MinIO folder: <strong className="text-foreground">{minioFolder}</strong></span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventId">
                Sajamska manifestacija <span className="text-rose-500">*</span>
              </Label>
              <select
                id="eventId"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground font-medium"
                required
              >
                {isLoadingEvents ? (
                  <option value="">Učitavanje manifestacija...</option>
                ) : (
                  <>
                    <option value="">-- Izaberite sajamsku manifestaciju --</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                    <option value="ostalo">Ostale manifestacije / Opšti promo materijal</option>
                  </>
                )}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPerson">
                Kontakt osoba <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="contactPerson"
                placeholder="Ime i prezime osobe za kontakt"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pib">PIB / Matični broj (opciono)</Label>
              <Input
                id="pib"
                placeholder="npr. 101234567"
                value={pib}
                onChange={(e) => setPib(e.target.value)}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                E-mail adresa <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="kontakt@vasafirma.rs"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">
                Telefon <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="phone"
                placeholder="+381 6X XXX XXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="h-11"
              />
            </div>
          </div>
        </div>

        {/* Sekcija 2: Tekst i Linkovi za promociju */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2 text-foreground">
            <Globe className="h-5 w-5 text-accent" />
            2. Tekst za objave, sajt i društvene mreže
          </h3>

          <div className="space-y-2">
            <Label htmlFor="description">
              Kratak opis delatnosti, noviteta i onoga što predstavljate na sajmu
            </Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Opišite ukratko vašu delatnost, premijere novih proizvoda, sajamske popuste ili akcije koje će posetioci moći da vide na vašem štandu..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-y"
            />
            <p className="text-xs text-muted-foreground">
              Ovaj tekst će naša PR služba koristiti za najavu vašeg štanda na društvenim mrežama i pripremu kataloga.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" /> Web sajt
              </Label>
              <Input
                placeholder="https://vasasajt.rs"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1.5">
                <Instagram className="h-3.5 w-3.5 text-rose-500" /> Instagram profil
              </Label>
              <Input
                placeholder="@vasafirma"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1.5">
                <Facebook className="h-3.5 w-3.5 text-blue-600" /> Facebook stranica
              </Label>
              <Input
                placeholder="facebook.com/vasafirma"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1.5">
                <Linkedin className="h-3.5 w-3.5 text-sky-600" /> LinkedIn profil
              </Label>
              <Input
                placeholder="linkedin.com/company/vasafirma"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Sekcija 3: Upload Fajlova (MinIO) */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2 text-foreground">
            <UploadCloud className="h-5 w-5 text-accent" />
            3. Prilozi i fajlovi za skladištenje na MinIO server
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 3A: LOGO UPLOAD */}
            <div className="rounded-xl border-2 border-dashed p-5 bg-surface space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-1.5 text-foreground">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    Zvanični Logotip
                  </span>
                  <Badge variant="secondary" className="text-[10px]">Vektor / HD</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Preporučeni formati: <strong>SVG, AI, PDF ili transparentni PNG</strong> visoke rezolucije.
                </p>
              </div>

              {logoFile ? (
                <div className="rounded-lg border bg-background p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate min-w-0">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="h-10 w-10 object-contain rounded border bg-white p-1" />
                    ) : (
                      <div className="h-10 w-10 rounded bg-muted flex items-center justify-center font-bold text-xs text-muted-foreground">
                        FILE
                      </div>
                    )}
                    <div className="truncate text-xs">
                      <p className="font-medium truncate text-foreground">{logoFile.name}</p>
                      <p className="text-muted-foreground">{(logoFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setLogoFile(null);
                      setLogoPreview(null);
                    }}
                    className="h-8 w-8 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer block border-2 border-dashed border-border/80 hover:border-accent/60 rounded-xl p-4 text-center transition-colors bg-background/50 hover:bg-background">
                  <UploadCloud className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                  <span className="text-xs font-semibold text-foreground block">Izaberite logotip</span>
                  <span className="text-[11px] text-muted-foreground block mt-0.5">SVG, PNG, PDF, AI</span>
                  <input
                    type="file"
                    accept="image/*,.svg,.pdf,.ai,.eps"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* 3B: SLIKE ZA DRUŠTVENE MREŽE */}
            <div className="rounded-xl border-2 border-dashed p-5 bg-surface space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-1.5 text-foreground">
                    <Instagram className="h-4 w-4 text-accent" />
                    Slike za Društvene Mreže
                  </span>
                  <Badge variant="secondary" className="text-[10px]">Više slika</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Fotografije proizvoda, štanda, mašina ili tima (JPG, PNG, WebP).
                </p>
              </div>

              {socialFiles.length > 0 && (
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {socialFiles.map((f, i) => (
                    <div key={i} className="rounded-md border bg-background p-2 flex items-center justify-between text-xs">
                      <span className="truncate max-w-[180px] font-medium">{f.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSocialFile(i)}
                        className="h-6 w-6 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <label className="cursor-pointer block border-2 border-dashed border-border/80 hover:border-accent/60 rounded-xl p-4 text-center transition-colors bg-background/50 hover:bg-background">
                <UploadCloud className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                <span className="text-xs font-semibold text-foreground block">Dodajte slike za objave</span>
                <span className="text-[11px] text-muted-foreground block mt-0.5">JPG, PNG (možete odabrati više)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSocialFilesChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* 3C: KATALOG I PROMO MATERIJALI */}
            <div className="rounded-xl border-2 border-dashed p-5 bg-surface space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-1.5 text-foreground">
                    <FileText className="h-4 w-4 text-accent" />
                    Materijali za Sajamski Katalog
                  </span>
                  <Badge variant="secondary" className="text-[10px]">PDF / DOCX / ZIP</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Priprema za štampu, tehnički listovi, brošure ili tekst kataloga.
                </p>
              </div>

              {catalogFiles.length > 0 && (
                <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                  {catalogFiles.map((f, i) => (
                    <div key={i} className="rounded-md border bg-background p-2 flex items-center justify-between text-xs">
                      <span className="truncate max-w-[180px] font-medium">{f.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCatalogFile(i)}
                        className="h-6 w-6 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <label className="cursor-pointer block border-2 border-dashed border-border/80 hover:border-accent/60 rounded-xl p-4 text-center transition-colors bg-background/50 hover:bg-background">
                <UploadCloud className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                <span className="text-xs font-semibold text-foreground block">Priložite katalog fajlove</span>
                <span className="text-[11px] text-muted-foreground block mt-0.5">PDF, DOCX, ZIP fajlovi</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.zip,.rar"
                  multiple
                  onChange={handleCatalogFilesChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button & Progress Indicator */}
        <div className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-accent shrink-0" />
            <span>Svi fajlovi se automatski smeštaju u vaš namenski folder na MinIO serveru.</span>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-w-[240px] h-12 font-bold text-base gap-2 rounded-xl shadow-md"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>{uploadProgressText || "Slanje materijala..."}</span>
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                <span>Pošaljite materijale za sajam</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
