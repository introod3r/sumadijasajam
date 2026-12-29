import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/pages/builder-demo")({
  beforeLoad: () => {
    throw redirect({ to: "/builder/$id", params: { id: "demo" } });
  },
  component: () => null,
});
