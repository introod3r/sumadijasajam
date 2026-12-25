import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsersLayout,
});

function AdminUsersLayout() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Korisnici i Uloge</h1>
        <p className="text-muted-foreground">Upravljanje pristupom, nalozima i nivoima privilegija u sistemu.</p>
      </div>

      <div className="border-b border-border">
        <nav className="flex space-x-8" aria-label="Tabs">
          <Link
            to="/admin/users"
            className="border-b-2 py-4 px-1 text-sm font-medium transition-colors"
            activeProps={{
              className: "border-primary text-primary",
            }}
            inactiveProps={{
              className: "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            }}
            activeOptions={{ exact: true }}
          >
            Pregled korisnika
          </Link>
          <Link
            to="/admin/users/roles"
            className="border-b-2 py-4 px-1 text-sm font-medium transition-colors"
            activeProps={{
              className: "border-primary text-primary",
            }}
            inactiveProps={{
              className: "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            }}
          >
            Uloge i dozvole (RBAC)
          </Link>
        </nav>
      </div>

      <div className="mt-4">
        <Outlet />
      </div>
    </div>
  );
}
