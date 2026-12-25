import { useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { Button } from '@/components/ui/button'
import { 
  Bold, 
  Italic, 
  List, 
  ListOrdered, 
  Heading2, 
  Heading3, 
  Quote, 
  Link as LinkIcon,
  Images,
  Plus
} from 'lucide-react'
import { Toggle } from '@/components/ui/toggle'
import { getGalleryAlbums, GalleryAlbum } from '@/lib/api/gallery'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

interface WysiwygEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false)
  const [albums, setAlbums] = useState<GalleryAlbum[]>([])

  useEffect(() => {
    if (isGalleryModalOpen) {
      getGalleryAlbums().then((res) => setAlbums(res))
    }
  }, [isGalleryModalOpen])

  if (!editor) {
    return null
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('URL linka:', previousUrl)
    if (url === null) {
      return
    }
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const insertAlbum = (album: GalleryAlbum) => {
    const photosHtml = album.images
      .map(
        (img) => `
        <figure class="my-2 inline-block w-full rounded-lg overflow-hidden border shadow-sm">
          <img src="${img.url}" alt="${img.caption || album.title}" class="w-full h-48 object-cover rounded-lg" />
          ${img.caption ? `<figcaption class="text-xs text-center text-muted-foreground p-1">${img.caption}</figcaption>` : ''}
        </figure>
      `
      )
      .join('')

    const galleryHtml = `
      <div class="embedded-gallery my-8 p-4 rounded-2xl border bg-muted/20" data-album-id="${album.id}">
        <div class="flex items-center justify-between mb-3 border-b pb-2">
          <h4 class="font-display font-bold text-base m-0 text-foreground">📷 Galerija: ${album.title}</h4>
          <span class="text-xs text-muted-foreground">${album.images.length} fotografija</span>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          ${photosHtml}
        </div>
      </div>
      <p></p>
    `

    editor.chain().focus().insertContent(galleryHtml).run()
    setIsGalleryModalOpen(false)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-muted/40 rounded-t-md">
        <Toggle 
          size="sm" 
          pressed={editor.isActive('heading', { level: 2 })}
          onPressedChange={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          aria-label="Naslov 2"
        >
          <Heading2 className="h-4 w-4" />
        </Toggle>
        
        <Toggle 
          size="sm" 
          pressed={editor.isActive('heading', { level: 3 })}
          onPressedChange={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          aria-label="Naslov 3"
        >
          <Heading3 className="h-4 w-4" />
        </Toggle>

        <div className="w-px h-6 bg-border mx-1" />

        <Toggle 
          size="sm" 
          pressed={editor.isActive('bold')}
          onPressedChange={() => editor.chain().focus().toggleBold().run()}
          aria-label="Podebljano"
        >
          <Bold className="h-4 w-4" />
        </Toggle>

        <Toggle 
          size="sm" 
          pressed={editor.isActive('italic')}
          onPressedChange={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Kurziv"
        >
          <Italic className="h-4 w-4" />
        </Toggle>
        
        <Toggle 
          size="sm" 
          pressed={editor.isActive('link')}
          onPressedChange={setLink}
          aria-label="Dodaj Link"
        >
          <LinkIcon className="h-4 w-4" />
        </Toggle>

        <div className="w-px h-6 bg-border mx-1" />

        <Toggle 
          size="sm" 
          pressed={editor.isActive('bulletList')}
          onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Lista sa tačkama"
        >
          <List className="h-4 w-4" />
        </Toggle>

        <Toggle 
          size="sm" 
          pressed={editor.isActive('orderedList')}
          onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Numerisana lista"
        >
          <ListOrdered className="h-4 w-4" />
        </Toggle>

        <Toggle 
          size="sm" 
          pressed={editor.isActive('blockquote')}
          onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
          aria-label="Citat"
        >
          <Quote className="h-4 w-4" />
        </Toggle>

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsGalleryModalOpen(true)}
          className="h-8 px-2.5 text-xs gap-1.5 text-accent hover:text-accent font-medium ml-auto"
        >
          <Images className="h-3.5 w-3.5" />
          Umetni Galeriju
        </Button>
      </div>

      {/* Gallery Insertion Modal */}
      <Dialog open={isGalleryModalOpen} onOpenChange={setIsGalleryModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Images className="h-5 w-5 text-accent" />
              Izaberite Foto Album za umetanje u tekst
            </DialogTitle>
            <DialogDescription>
              Kliknite na album da biste ga umetnuli u ovaj članak sa svim fotografijama.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {albums.map((album) => (
              <div
                key={album.id}
                onClick={() => insertAlbum(album)}
                className="group border rounded-xl p-3 bg-card hover:border-accent hover:shadow-md transition-all cursor-pointer space-y-2 flex flex-col justify-between"
              >
                <div className="aspect-video rounded-lg overflow-hidden bg-muted relative">
                  <img
                    src={album.coverImage || album.images[0]?.url || "https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?q=80&w=1200&auto=format&fit=crop"}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-2 left-2">
                    <Badge variant="secondary" className="text-[10px] bg-background/80 backdrop-blur-xs">
                      {album.category}
                    </Badge>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-sm group-hover:text-accent transition-colors line-clamp-1">
                    {album.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {album.images.length} fotografija • {album.date}
                  </p>
                </div>
              </div>
            ))}

            {albums.length === 0 && (
              <div className="col-span-2 text-center py-8 text-muted-foreground">
                Trenutno nema kreiranih albuma. Idite u sekciju Galerija da kreirate prvi album.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function WysiwygEditor({ value, onChange }: WysiwygEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline underline-offset-4',
        },
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base prose-neutral dark:prose-invert max-w-none focus:outline-none min-h-[200px] p-4',
      },
    },
  })

  // Synchronize external value changes if needed (e.g. initial load)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, false)
    }
  }, [value, editor])

  return (
    <div className="border rounded-md shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow bg-background">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} className="cursor-text" />
    </div>
  )
}
