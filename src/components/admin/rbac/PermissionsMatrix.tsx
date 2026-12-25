import { useState } from "react";
import { Check, X, ShieldAlert, Plus } from "lucide-react";
import { RoleBadge, type Role } from "./RoleBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

interface Permission {
  id: string;
  resource: string;
  actions: {
    read: boolean;
    create: boolean;
    update: boolean;
    delete: boolean;
  };
}

const RESOURCES = [
  "Stranice",
  "Događaji",
  "Vesti",
  "Izlagači",
  "Mediji",
  "Podešavanja",
  "Korisnici",
];

const mockPermissions: Record<Role, Permission[]> = {
  "Admin": RESOURCES.map(res => ({
    id: res.toLowerCase(),
    resource: res,
    actions: { read: true, create: true, update: true, delete: true }
  })),
  "Urednik": RESOURCES.map(res => ({
    id: res.toLowerCase(),
    resource: res,
    actions: { 
      read: true, 
      create: ["Stranice", "Vesti", "Događaji"].includes(res), 
      update: ["Stranice", "Vesti", "Događaji"].includes(res), 
      delete: ["Vesti"].includes(res) 
    }
  })),
  "Menadžer izlagača": RESOURCES.map(res => ({
    id: res.toLowerCase(),
    resource: res,
    actions: { 
      read: ["Izlagači", "Događaji", "Mediji"].includes(res), 
      create: ["Izlagači"].includes(res), 
      update: ["Izlagači"].includes(res), 
      delete: false 
    }
  })),
  "Organizator": RESOURCES.map(res => ({
    id: res.toLowerCase(),
    resource: res,
    actions: { 
      read: ["Događaji", "Prostor", "Mediji"].includes(res), 
      create: ["Događaji"].includes(res), 
      update: ["Događaji"].includes(res), 
      delete: false 
    }
  })),
};

export function PermissionsMatrix() {
  const [selectedRole, setSelectedRole] = useState<Role>("Urednik");
  const permissions = mockPermissions[selectedRole];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Uloge i dozvole (RBAC)</h2>
          <p className="text-sm text-muted-foreground">Konfigurišite nivo pristupa za svaku ulogu u sistemu.</p>
        </div>
        <Button variant="outline">
          <Plus className="mr-2 h-4 w-4" />
          Nova uloga
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap pb-2 border-b border-border">
        {(Object.keys(mockPermissions) as Role[]).map((role) => (
          <button
            key={role}
            onClick={() => setSelectedRole(role)}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
              selectedRole === role 
                ? "bg-muted text-foreground border-b-2 border-primary" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            {role}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
        <div className="flex items-center gap-3">
          <RoleBadge role={selectedRole} />
          <span className="text-sm text-muted-foreground">
            Pregled dozvola za izabranu ulogu. Promene se automatski čuvaju u lokalnom stanju.
          </span>
        </div>
        <Button size="sm">Sačuvaj izmene</Button>
      </div>

      <div className="rounded-md border bg-card overflow-x-auto">
        <Table className="min-w-[600px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[200px]">Resurs</TableHead>
              <TableHead className="text-center">Čitanje (Read)</TableHead>
              <TableHead className="text-center">Kreiranje (Create)</TableHead>
              <TableHead className="text-center">Izmena (Update)</TableHead>
              <TableHead className="text-center">Brisanje (Delete)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {permissions.map((perm) => (
              <TableRow key={perm.id}>
                <TableCell className="font-medium">{perm.resource}</TableCell>
                <TableCell className="text-center">
                  <Checkbox 
                    checked={perm.actions.read} 
                    disabled={selectedRole === "Admin"} 
                    className="mx-auto"
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox 
                    checked={perm.actions.create} 
                    disabled={selectedRole === "Admin"} 
                    className="mx-auto"
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox 
                    checked={perm.actions.update} 
                    disabled={selectedRole === "Admin"} 
                    className="mx-auto"
                  />
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox 
                    checked={perm.actions.delete} 
                    disabled={selectedRole === "Admin"} 
                    className="mx-auto"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {selectedRole === "Admin" && (
        <div className="flex items-start gap-3 p-4 bg-destructive/10 text-destructive rounded-lg border border-destructive/20 mt-4">
          <ShieldAlert className="w-5 h-5 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold">Super Administrator</p>
            <p>Ova uloga ima pun pristup svim resursima i funkcijama sistema. Njene dozvole se ne mogu menjati niti ograničiti.</p>
          </div>
        </div>
      )}
    </div>
  );
}
