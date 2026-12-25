import { useState } from "react";
import { MoreHorizontal, Plus, ShieldAlert } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "Aktivan" | "Neaktivan";
  lastLogin: string;
}

const mockUsers: User[] = [
  { id: "1", name: "Jovan Petrović", email: "jovan@sumadijasajam.rs", role: "Admin", status: "Aktivan", lastLogin: "Pre 2 sata" },
  { id: "2", name: "Milica Đorđević", email: "milica@sumadijasajam.rs", role: "Urednik", status: "Aktivan", lastLogin: "Pre 1 dan" },
  { id: "3", name: "Nikola Savić", email: "nikola@sumadijasajam.rs", role: "Menadžer izlagača", status: "Aktivan", lastLogin: "Pre 5 dana" },
  { id: "4", name: "Ana Ilić", email: "ana@sumadijasajam.rs", role: "Organizator", status: "Neaktivan", lastLogin: "Pre 2 nedelje" },
];

export function UsersTable() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("Urednik");

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;
    
    const newUser: User = {
      id: Math.random().toString(36).substring(7),
      name: newName,
      email: newEmail,
      role: newRole,
      status: "Aktivan",
      lastLogin: "Nikad"
    };
    
    setUsers([...users, newUser]);
    setNewName("");
    setNewEmail("");
    setNewRole("Urednik");
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Korisnici sistema</h2>
          <p className="text-sm text-muted-foreground">Upravljajte pristupom administraciji i ulogama.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Dodaj korisnika
          </Button>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleAddUser}>
              <DialogHeader>
                <DialogTitle>Dodaj novog korisnika</DialogTitle>
                <DialogDescription>
                  Unesite podatke o novom korisniku. Prijemni email sa uputstvom će biti poslat na unetu adresu.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Ime
                  </Label>
                  <Input
                    id="name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="col-span-3"
                    placeholder="Puno ime i prezime"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="col-span-3"
                    placeholder="korisnik@sumadijasajam.rs"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="role" className="text-right">
                    Uloga
                  </Label>
                  <div className="col-span-3">
                    <Select value={newRole} onValueChange={(val) => setNewRole(val as Role)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Izaberi ulogu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Urednik">Urednik</SelectItem>
                        <SelectItem value="Menadžer izlagača">Menadžer izlagača</SelectItem>
                        <SelectItem value="Organizator">Organizator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Sačuvaj korisnika</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ime i prezime</TableHead>
              <TableHead>Email adresa</TableHead>
              <TableHead>Uloga</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Poslednja prijava</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <RoleBadge role={user.role} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <div className={`h-2 w-2 rounded-full ${user.status === 'Aktivan' ? 'bg-green-500' : 'bg-destructive'}`} />
                    {user.status}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{user.lastLogin}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Otvori meni</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Akcije</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Promeni ulogu</DropdownMenuItem>
                      <DropdownMenuItem>Resetuj lozinku</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:bg-destructive focus:text-destructive-foreground">
                        Suspenduj nalog
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  Nema dodatih korisnika.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
