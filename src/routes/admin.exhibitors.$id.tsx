import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ExhibitorForm, ExhibitorDbData } from "@/components/admin/exhibitors/ExhibitorForm";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const Route = createFileRoute("/admin/exhibitors/$id")({
  loader: async ({ params }): Promise<{ initialData?: ExhibitorDbData; isNew: boolean }> => {
    if (params.id === "new" || !UUID_REGEX.test(params.id)) {
      return { isNew: true };
    }
    const { data, error } = await supabase
      .from("exhibitors")
      .select("id, name, website_url, exhibitor_translations(description, status, language_code)")
      .eq("id", params.id)
      .maybeSingle();

    if (error || !data) {
      return { isNew: true };
    }
    const trans =
      (data as any).exhibitor_translations?.find((t: any) => t.language_code === "sr-Latn") ||
      (data as any).exhibitor_translations?.[0];

    return {
      isNew: false,
      initialData: {
        id: data.id,
        name: data.name,
        website_url: data.website_url,
        description: trans?.description || "",
        status: trans?.status || "DRAFT",
      },
    };
  },
  component: AdminExhibitorEdit,
});

function AdminExhibitorEdit() {
  const { initialData, isNew } = Route.useLoaderData();

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Izlagač</h1>
        <p className="text-muted-foreground">Upravljanje podacima kompanije u katalogu izlagača.</p>
      </div>

      <ExhibitorForm initialData={initialData} isNew={isNew} />
    </div>
  );
}
