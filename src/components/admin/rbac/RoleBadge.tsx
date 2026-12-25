import { Badge } from "@/components/ui/badge";

export type Role = "Admin" | "Urednik" | "Menadžer izlagača" | "Organizator";

interface RoleBadgeProps {
  role: Role;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const variantMap: Record<Role, "default" | "secondary" | "destructive" | "outline"> = {
    "Admin": "destructive",
    "Urednik": "default",
    "Menadžer izlagača": "secondary",
    "Organizator": "outline"
  };

  return <Badge variant={variantMap[role]}>{role}</Badge>;
}
