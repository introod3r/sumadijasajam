import { createFileRoute } from "@tanstack/react-router";
import { PermissionsMatrix } from "@/components/admin/rbac/PermissionsMatrix";

export const Route = createFileRoute("/admin/users/roles")({
  component: RolesRoute,
});

function RolesRoute() {
  return <PermissionsMatrix />;
}
