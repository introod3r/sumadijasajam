import { z } from "zod";

export const HeroBlockSchema = z.object({
  type: z.literal("hero"),
  title: z.string().min(1, "Naslov je obavezan"),
  subtitle: z.string().optional(),
  image_url: z.string().optional(),
  cta_label: z.string().optional(),
  cta_url: z.string().optional(),
});

export const RichTextBlockSchema = z.object({
  type: z.literal("richText"),
  content: z.string(),
});

export const ImageBlockSchema = z.object({
  type: z.literal("image"),
  image_url: z.string().min(1, "Slika je obavezna"),
  alt_text: z.string().optional(),
  caption: z.string().optional(),
});

export const GalleryBlockSchema = z.object({
  type: z.literal("gallery"),
  title: z.string().optional(),
  album_id: z.string().optional(),
  layout: z.enum(["grid", "carousel", "featured"]).default("grid").optional(),
  columns: z.number().min(2).max(6).default(3).optional(),
  show_title: z.boolean().default(true).optional(),
  show_captions: z.boolean().default(true).optional(),
  images: z.array(z.object({
    url: z.string(),
    alt: z.string().optional(),
    caption: z.string().optional(),
  })).default([]),
});

export const AnyBlockSchema = z.discriminatedUnion("type", [
  HeroBlockSchema,
  RichTextBlockSchema,
  ImageBlockSchema,
  GalleryBlockSchema,
]);

export type HeroBlockType = z.infer<typeof HeroBlockSchema>;
export type RichTextBlockType = z.infer<typeof RichTextBlockSchema>;
export type ImageBlockType = z.infer<typeof ImageBlockSchema>;
export type GalleryBlockType = z.infer<typeof GalleryBlockSchema>;
export type AnyBlockType = z.infer<typeof AnyBlockSchema>;

// Default initializers for new blocks
export const defaultBlockValues: Record<string, Partial<AnyBlockType>> = {
  hero: { type: "hero", title: "", subtitle: "", image_url: "", cta_label: "", cta_url: "" },
  richText: { type: "richText", content: "" },
  image: { type: "image", image_url: "", alt_text: "", caption: "" },
  gallery: { 
    type: "gallery", 
    title: "", 
    album_id: "", 
    layout: "grid", 
    columns: 3, 
    show_title: true, 
    show_captions: true, 
    images: [] 
  },
};
