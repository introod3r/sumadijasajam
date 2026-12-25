import { createFileRoute } from "@tanstack/react-router";
import { ExhibitorsTable } from "@/components/admin/exhibitors/ExhibitorsTable";

export const Route = createFileRoute("/admin/exhibitors/")({
  component: AdminExhibitorsIndex,
});

function AdminExhibitorsIndex() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Izlagači</h1>
        <p className="text-muted-foreground">Upravljanje bazom kompanija izlagača na sajmovima.</p>
      </div>

      <ExhibitorsTable />
    </div>
  );
}
