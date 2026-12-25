import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY! // Use service key to bypass RLS for migration
);

async function run() {
  console.log("Starting news blocks migration...");
  
  const { data: translations, error } = await supabase
    .from("news_translations")
    .select("id, content_blocks");
    
  if (error) {
    console.error("Failed to fetch translations", error);
    return;
  }
  
  let updatedCount = 0;
  
  for (const t of translations) {
    if (!t.content_blocks || !Array.isArray(t.content_blocks)) continue;
    
    let needsUpdate = false;
    const newBlocks = t.content_blocks.map((block: any) => {
      if (typeof block === "string") {
        needsUpdate = true;
        return {
          type: "richText",
          content: block
        };
      }
      return block;
    });
    
    if (needsUpdate) {
      const { error: updateError } = await supabase
        .from("news_translations")
        .update({ content_blocks: newBlocks })
        .eq("id", t.id);
        
      if (updateError) {
        console.error(`Failed to update translation ${t.id}`, updateError);
      } else {
        updatedCount++;
      }
    }
  }
  
  console.log(`Migration complete! Updated ${updatedCount} news translations.`);
}

run();
