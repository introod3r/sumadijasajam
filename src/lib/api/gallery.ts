import { supabase } from "@/integrations/supabase/client";

export type PublishStatus = "DRAFT" | "REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";

export interface GalleryImage {
  id: string;
  url: string;
  caption?: string;
  order: number;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  description?: string;
  coverImage?: string;
  images: GalleryImage[];
  status: PublishStatus;
  createdAt: string;
  updatedAt?: string;
}

const STORAGE_KEY = "cms_gallery_albums_data";

const INITIAL_ALBUMS: GalleryAlbum[] = [
  {
    id: "album-1",
    slug: "sajam-poljoprivrede-2025",
    title: "Sajam Poljoprivrede 2025",
    category: "Sajmovi",
    date: "Septembar 2025",
    description: "Zvanična fotogalerija sa 19. Međunarodnog sajma poljoprivrede u Kragujevcu.",
    coverImage: "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop",
    status: "PUBLISHED",
    createdAt: new Date("2025-09-10").toISOString(),
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop", caption: "Glavna hala - otvaranje sajma", order: 0 },
      { id: "img-2", url: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=1200&auto=format&fit=crop", caption: "Poljoprivredna mehanizacija na otvorenom platou", order: 1 },
      { id: "img-3", url: "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=1200&auto=format&fit=crop", caption: "Izložba organskih proizvoda i voćarstva", order: 2 },
    ]
  },
  {
    id: "album-2",
    slug: "sajam-turizma-2025",
    title: "Sajam Turizma i Seoskog Turizma",
    category: "Sajmovi",
    date: "April 2025",
    description: "Fotografije sa 15. Sajma turizma i seoskog turizma.",
    coverImage: "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200&auto=format&fit=crop",
    status: "PUBLISHED",
    createdAt: new Date("2025-04-15").toISOString(),
    images: [
      { id: "img-4", url: "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200&auto=format&fit=crop", caption: "Promocija turističkih regija Srbije", order: 0 },
      { id: "img-5", url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop", caption: "Prezentacije turističkih organizacija", order: 1 },
    ]
  },
  {
    id: "album-3",
    slug: "sajam-automobila-2024",
    title: "Sajam Automobila Kragujevac",
    category: "Sajmovi",
    date: "Decembar 2024",
    description: "Tradicionalni sajam automobila i auto opreme 'Auto Expo Kragujevac'.",
    coverImage: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=1200&auto=format&fit=crop",
    status: "PUBLISHED",
    createdAt: new Date("2024-12-05").toISOString(),
    images: [
      { id: "img-6", url: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=1200&auto=format&fit=crop", caption: "Premijere novih modela automobila", order: 0 },
      { id: "img-7", url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop", caption: "Izložbeni prostor u Hali A", order: 1 },
    ]
  },
  {
    id: "album-4",
    slug: "deciji-sajam-2024",
    title: "Dečiji Sajam Zimska Čarolija",
    category: "Manifestacije",
    date: "Decembar 2024",
    description: "Bogat edukativni i zabavni program za najmlađe posetioce.",
    coverImage: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1200&auto=format&fit=crop",
    status: "PUBLISHED",
    createdAt: new Date("2024-12-20").toISOString(),
    images: [
      { id: "img-8", url: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1200&auto=format&fit=crop", caption: "Kreativne radionice i predstave", order: 0 },
    ]
  },
];

function getStoredAlbums(): GalleryAlbum[] {
  if (typeof window === "undefined") return INITIAL_ALBUMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ALBUMS));
      return INITIAL_ALBUMS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading gallery albums from storage:", err);
    return INITIAL_ALBUMS;
  }
}

function saveStoredAlbums(albums: GalleryAlbum[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(albums));
  } catch (err) {
    console.error("Error saving gallery albums to storage:", err);
  }
}

// Get all albums
export async function getGalleryAlbums(publishedOnly: boolean = false): Promise<GalleryAlbum[]> {
  // Try Supabase first
  const { data, error } = await supabase
    .from("gallery_albums")
    .select("*, images:gallery_images(*)")
    .order("created_at", { ascending: false });

  if (!error && data) {
    const mapped: GalleryAlbum[] = data.map((row: any) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category || "Sajmovi",
      date: row.date || "",
      description: row.description || "",
      coverImage: row.cover_image || "",
      status: row.status || "PUBLISHED",
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      images: Array.isArray(row.images)
        ? row.images
            .map((img: any) => ({
              id: img.id,
              url: img.url,
              caption: img.caption || "",
              order: img.order_index || 0,
            }))
            .sort((a: any, b: any) => a.order - b.order)
        : [],
    }));

    if (publishedOnly) {
      return mapped.filter((a) => a.status === "PUBLISHED");
    }
    return mapped;
  }

  // Fallback to localStorage
  const stored = getStoredAlbums();
  if (publishedOnly) {
    return stored.filter((a) => a.status === "PUBLISHED");
  }
  return stored;
}

// Get single album by ID
export async function getGalleryAlbumById(id: string): Promise<GalleryAlbum | null> {
  const albums = await getGalleryAlbums();
  return albums.find((a) => a.id === id) || null;
}

// Get single album by Slug
export async function getGalleryAlbumBySlug(slug: string): Promise<GalleryAlbum | null> {
  const albums = await getGalleryAlbums();
  return albums.find((a) => a.slug === slug) || null;
}

// Create new album
export async function createGalleryAlbum(
  data: Partial<GalleryAlbum>
): Promise<{ data: GalleryAlbum | null; error: Error | null }> {
  const slug = (data.slug || data.title || "album")
    .toLowerCase()
    .trim()
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/đ/g, "dj")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const newAlbum: GalleryAlbum = {
    id: data.id || "album-" + Date.now(),
    slug,
    title: data.title || "Novi Album",
    category: data.category || "Sajmovi",
    date: data.date || "2026",
    description: data.description || "",
    coverImage: data.coverImage || (data.images?.[0]?.url || ""),
    images: data.images || [],
    status: data.status || "DRAFT",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Try insert to supabase (album + images)
  try {
    const { error: albumErr } = await supabase.from("gallery_albums").insert({
      id: newAlbum.id,
      slug: newAlbum.slug,
      title: newAlbum.title,
      category: newAlbum.category,
      date: newAlbum.date,
      description: newAlbum.description,
      cover_image: newAlbum.coverImage,
      status: newAlbum.status,
    });
    if (!albumErr && newAlbum.images.length > 0) {
      await supabase.from("gallery_images").insert(
        newAlbum.images.map((img, idx) => ({
          id: img.id || `img-${Date.now()}-${idx}`,
          album_id: newAlbum.id,
          url: img.url,
          caption: img.caption || null,
          order_index: img.order ?? idx,
        }))
      );
    }
  } catch (e) {
    console.warn("Supabase gallery_albums table not available, using persistent storage:", e);
  }

  // Update local storage
  const current = getStoredAlbums();
  const updated = [newAlbum, ...current];
  saveStoredAlbums(updated);

  return { data: newAlbum, error: null };
}

// Update album
export async function updateGalleryAlbum(
  id: string,
  updates: Partial<GalleryAlbum>
): Promise<{ data: GalleryAlbum | null; error: Error | null }> {
  // Try update in supabase (album + replace gallery_images if supplied)
  try {
    const { error: albumErr } = await supabase
      .from("gallery_albums")
      .update({
        ...(updates.title && { title: updates.title }),
        ...(updates.slug && { slug: updates.slug }),
        ...(updates.category && { category: updates.category }),
        ...(updates.date && { date: updates.date }),
        ...(updates.description !== undefined && { description: updates.description }),
        ...(updates.coverImage !== undefined && { cover_image: updates.coverImage }),
        ...(updates.status && { status: updates.status }),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (!albumErr && Array.isArray(updates.images)) {
      await supabase.from("gallery_images").delete().eq("album_id", id);
      if (updates.images.length > 0) {
        await supabase.from("gallery_images").insert(
          updates.images.map((img, idx) => ({
            id: img.id || `img-${Date.now()}-${idx}`,
            album_id: id,
            url: img.url,
            caption: img.caption || null,
            order_index: img.order ?? idx,
          }))
        );
      }
    }
  } catch (e) {
    console.warn("Supabase update error:", e);
  }

  // Update local storage
  const current = getStoredAlbums();
  let updatedAlbum: GalleryAlbum | null = null;

  const updated = current.map((album) => {
    if (album.id === id) {
      updatedAlbum = {
        ...album,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return updatedAlbum;
    }
    return album;
  });

  if (!updatedAlbum && updates.title) {
    // If not found in current, create it
    updatedAlbum = {
      id,
      slug: updates.slug || "album",
      title: updates.title,
      category: updates.category || "Sajmovi",
      date: updates.date || "2026",
      description: updates.description || "",
      coverImage: updates.coverImage || "",
      images: updates.images || [],
      status: updates.status || "DRAFT",
      createdAt: new Date().toISOString(),
    };
    updated.unshift(updatedAlbum);
  }

  saveStoredAlbums(updated);
  return { data: updatedAlbum, error: null };
}

// Delete album
export async function deleteGalleryAlbum(id: string): Promise<{ error: Error | null }> {
  try {
    await supabase.from("gallery_albums").delete().eq("id", id);
  } catch (e) {
    console.warn("Supabase delete error:", e);
  }

  const current = getStoredAlbums();
  const updated = current.filter((a) => a.id !== id);
  saveStoredAlbums(updated);

  return { error: null };
}

// Quick status update
export async function updateGalleryAlbumStatus(
  id: string,
  status: PublishStatus
): Promise<{ error: Error | null }> {
  return await updateGalleryAlbum(id, { status });
}

// Quick category update
export async function updateGalleryAlbumCategory(
  id: string,
  category: string
): Promise<{ error: Error | null }> {
  return await updateGalleryAlbum(id, { category });
}
