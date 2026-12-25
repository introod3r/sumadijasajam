import { createFileRoute } from "@tanstack/react-router";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Edit2, 
  Shield, 
  User, 
  Clock, 
  Trash2, 
  Folder, 
  FolderPlus, 
  FolderOpen, 
  ChevronDown, 
  Check, 
  CheckCircle2, 
  FileEdit, 
  Archive, 
  Search, 
  Tag,
  ShieldCheck,
  UserCheck,
  UserX,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/admin/users/")({
  component: AdminUsers,
});

type UserStatus = "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED";

const STATUS_CONFIG: Record<
  UserStatus,
  { label: string; description: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  ACTIVE: {
    label: "AKTIVAN",
    description: "Pun pristup u skladu sa ulogom",
    badgeClass: "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-500/30",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "NA ČEKANJU",
    description: "Čeka verifikaciju naloga",
    badgeClass: "bg-sky-500/15 text-sky-600 hover:bg-sky-500/25 border-sky-500/30",
    icon: Clock,
  },
  INACTIVE: {
    label: "NEAKTIVAN",
    description: "Nalog trenutno nije aktivan",
    badgeClass: "bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-amber-500/30",
    icon: Clock,
  },
  SUSPENDED: {
    label: "SUSPENDOVAN",
    description: "Pristup je blokiran",
    badgeClass: "bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 border-rose-500/30",
    icon: UserX,
  },
};

interface CmsUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: UserStatus;
  lastLogin: string;
}

const INITIAL_USERS: CmsUser[] = [
  { id: "1", name: "Glavni Administrator", email: "admin@sumadijasajam.rs", role: "Administrator", status: "ACTIVE", lastLogin: "Pre 10 minuta" },
  { id: "2", name: "Urednik Sadržaja", email: "urednik@sumadijasajam.rs", role: "Urednik", status: "ACTIVE", lastLogin: "Juče, 14:30" },
  { id: "3", name: "Marketing Služba", email: "marketing@sumadijasajam.rs", role: "Urednik", status: "ACTIVE", lastLogin: "Pre 2 dana" },
  { id: "4", name: "Agro Partner DOO", email: "izlagac@agropartner.rs", role: "Izlagač", status: "ACTIVE", lastLogin: "Pre 5 dana" },
  { id: "5", name: "Auto Centar Kragujevac", email: "kontakt@autocentar.rs", role: "Izlagač", status: "PENDING", lastLogin: "Nikada" },
  { id: "6", name: "Stari Klijent", email: "suspendovan@primer.rs", role: "Izlagač", status: "SUSPENDED", lastLogin: "Pre 2 meseca" },
];

const DEFAULT_ROLES = [
  "Administrator",
  "Urednik",
  "Izlagač",
  "Organizator",
  "Posetilac"
];

function AdminUsers() {
  const [users, setUsers] = useState<CmsUser[]>(INITIAL_USERS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewRoleDialogOpen, setIsNewRoleDialogOpen] = useState(false);

  const [newUserData, setNewUserData] = useState({ name: "", email: "", role: "Urednik" });
  const [newRoleName, setNewRoleName] = useState("");
  
  const [customRoles, setCustomRoles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cms_user_roles");
      return saved ? JSON.parse(saved) : DEFAULT_ROLES;
    } catch {
      return DEFAULT_ROLES;
    }
  });

  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("name-asc");
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  // Collect all unique roles
  const allRoles = useMemo(() => {
    const fromUsers = users.map((u) => u.role);
    const combined = Array.from(new Set([...customRoles, ...fromUsers])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b));
  }, [users, customRoles]);

  // Role counts
  const roleCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: users.length };
    users.forEach((u) => {
      const r = u.role || "Urednik";
      counts[r] = (counts[r] || 0) + 1;
    });
    return counts;
  }, [users]);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.name.trim() || !newUserData.email.trim()) {
      toast.error("Unesite ime i email korisnika");
      return;
    }

    const newUser: CmsUser = {
      id: "user-" + Date.now(),
      name: newUserData.name.trim(),
      email: newUserData.email.trim(),
      role: newUserData.role,
      status: "ACTIVE",
      lastLogin: "Upravo kreiran",
    };

    setUsers((prev) => [newUser, ...prev]);
    toast.success("Korisnik uspešno dodat!", {
      description: `Uloga: ${newUserData.role}`,
    });
    setIsDialogOpen(false);
    setNewUserData({ name: "", email: "", role: "Urednik" });
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newRoleName.trim();
    if (!trimmed) {
      toast.error("Unesite naziv uloge / grupe");
      return;
    }
    if (allRoles.includes(trimmed)) {
      toast.info("Uloga već postoji");
      setIsNewRoleDialogOpen(false);
      setSelectedRole(trimmed);
      return;
    }
    const updated = [...customRoles, trimmed];
    setCustomRoles(updated);
    try {
      localStorage.setItem("cms_user_roles", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    toast.success(`Uloga / Grupa "${trimmed}" je kreirana!`);
    setNewRoleName("");
    setIsNewRoleDialogOpen(false);
    setSelectedRole(trimmed);
  };

  const handleDeleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    toast.success("Korisnik je uklonjen.");
  };

  // Quick Status Change
  const handleStatusChange = (user: CmsUser, newStatus: UserStatus) => {
    if (user.status === newStatus) return;

    setUpdatingStatusId(user.id);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u))
    );
    setUpdatingStatusId(null);

    const config = STATUS_CONFIG[newStatus];
    toast.success(`Status promenjen u: ${config.label}`, {
      description: `Korisnik "${user.name}" je ažuriran.`,
    });
  };

  // Quick Role / Category Change
  const handleRoleChange = (user: CmsUser, newRole: string) => {
    if (user.role === newRole) return;

    setUpdatingRoleId(user.id);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u))
    );
    setUpdatingRoleId(null);

    toast.success(`Uloga ažurirana: ${newRole}`, {
      description: `Korisnik "${user.name}" je prebačen u grupu "${newRole}".`,
    });
  };

  // Filter and sort users
  const filteredAndSortedUsers = useMemo(() => {
    let result = [...users];

    // Filter by Role
    if (selectedRole !== "ALL") {
      result = result.filter((u) => u.role === selectedRole);
    }

    // Filter by Search Query
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((u) => {
        const name = (u.name || "").toLowerCase();
        const email = (u.email || "").toLowerCase();
        const role = (u.role || "").toLowerCase();
        return name.includes(q) || email.includes(q) || role.includes(q);
      });
    }

    // Sort
    return result.sort((a, b) => {
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();

      switch (sortOrder) {
        case "name-asc":
          return nameA.localeCompare(nameB);
        case "name-desc":
          return nameB.localeCompare(nameA);
        default:
          return 0;
      }
    });
  }, [users, selectedRole, searchQuery, sortOrder]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Korisnici i Uloge</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {users.length} {users.length === 1 ? "korisnik" : "korisnika"}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Upravljajte nalozima administratora, urednika, izlagača i definisanjem korisničkih grupa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={() => setIsNewRoleDialogOpen(true)}
            className="gap-2 shadow-sm"
          >
            <FolderPlus className="h-4 w-4 text-accent" />
            Nova Uloga
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-sm">
                <Plus className="h-4 w-4" />
                Novi Korisnik
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dodavanje novog korisnika</DialogTitle>
                <DialogDescription>
                  Unesite podatke i dodelite ulogu novom administratoru ili izlagaču.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateUser} className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="userName">Ime i Prezime / Naziv Organizacije</Label>
                  <Input 
                    id="userName" 
                    value={newUserData.name} 
                    onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })} 
                    placeholder="npr. Marko Petrović"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userEmail">Email Adresa</Label>
                  <Input 
                    id="userEmail" 
                    type="email"
                    value={newUserData.email} 
                    onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })} 
                    placeholder="marko@sumadijasajam.rs"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userRole">Uloga / Grupa</Label>
                  <Select 
                    value={newUserData.role} 
                    onValueChange={(val) => setNewUserData({ ...newUserData, role: val })}
                  >
                    <SelectTrigger id="userRole">
                      <SelectValue placeholder="Izaberite ulogu" />
                    </SelectTrigger>
                    <SelectContent>
                      {allRoles.map((r) => (
                        <SelectItem key={r} value={r}>
                          📁 {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Odustani
                  </Button>
                  <Button type="submit">Kreiraj Korisnika</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Category Folders Navigation Bar */}
      <div className="bg-surface/50 border rounded-xl p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5 text-accent" />
            Uloge i Grupe Korisnika
          </span>
          <span className="text-xs text-muted-foreground">
            {selectedRole === "ALL" 
              ? `Prikazano: Svi korisnici (${users.length})` 
              : `Prikazano: ${selectedRole} (${roleCounts[selectedRole] || 0})`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedRole === "ALL" ? "default" : "outline"}
            onClick={() => setSelectedRole("ALL")}
            className="h-8 rounded-lg text-xs gap-1.5"
          >
            <Users className="h-3.5 w-3.5" />
            Svi korisnici
            <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
              selectedRole === "ALL" 
                ? "bg-primary-foreground/20 text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {users.length}
            </span>
          </Button>

          {allRoles.map((role) => {
            const count = roleCounts[role] || 0;
            const isSelected = selectedRole === role;
            return (
              <Button
                key={role}
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => setSelectedRole(role)}
                className={`h-8 rounded-lg text-xs gap-1.5 ${
                  !isSelected && count > 0 ? "border-dashed" : ""
                }`}
              >
                <Folder className={`h-3.5 w-3.5 ${isSelected ? "" : "text-amber-500"}`} />
                {role}
                <span className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected 
                    ? "bg-primary-foreground/20 text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  {count}
                </span>
              </Button>
            );
          })}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsNewRoleDialogOpen(true)}
            className="h-8 rounded-lg text-xs gap-1 text-muted-foreground hover:text-foreground border border-dashed border-border/80"
          >
            <Plus className="h-3.5 w-3.5" />
            Dodaj ulogu
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Pretraži po imenu, emailu, ulozi..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Sortiranje:</span>
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-[180px] h-10">
              <SelectValue placeholder="Sortiraj po..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">Ime (A-Z)</SelectItem>
              <SelectItem value="name-desc">Ime (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="w-[280px]">Korisnik</TableHead>
              <TableHead>Uloga / Grupa</TableHead>
              <TableHead className="min-w-[170px]">Status Naloga</TableHead>
              <TableHead>Poslednja Prijava</TableHead>
              <TableHead className="text-right w-[100px]">Akcije</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="font-medium text-foreground">Nema pronađenih korisnika</p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery 
                        ? "Pokušajte sa drugačijim pojmom za pretragu." 
                        : selectedRole !== "ALL" 
                        ? `U grupi "${selectedRole}" još uvek nema dodeljenih naloga.`
                        : "Nema unetih korisnika."}
                    </p>
                    {selectedRole !== "ALL" && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        onClick={() => setSelectedRole("ALL")}
                        className="text-xs"
                      >
                        Prikaži sve korisnike
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedUsers.map((user) => {
                const currentStatus = user.status;
                const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.ACTIVE;
                const StatusIcon = statusConfig.icon;

                return (
                  <TableRow key={user.id} className="group hover:bg-muted/50 transition-colors">
                    {/* User info */}
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-surface border flex items-center justify-center text-muted-foreground shrink-0 group-hover:border-accent/40 transition-colors">
                          <User className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-foreground truncate">{user.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Role / Group Folder Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingRoleId === user.id}
                            className="h-7 px-2.5 rounded-lg text-xs gap-1.5 font-normal bg-background hover:bg-muted/80 border-dashed border-border"
                          >
                            <Shield className={`h-3.5 w-3.5 ${
                              user.role === 'Administrator' ? 'text-accent' : 
                              user.role === 'Urednik' ? 'text-emerald-500' : 'text-muted-foreground'
                            }`} />
                            <span className="truncate max-w-[130px]">{user.role}</span>
                            <ChevronDown className="h-3 w-3 opacity-50 shrink-0 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground flex items-center gap-1">
                            <Tag className="h-3 w-3" /> Promeni ulogu korisnika:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {allRoles.map((r) => (
                            <DropdownMenuItem
                              key={r}
                              onClick={() => handleRoleChange(user, r)}
                              className="text-xs gap-2 cursor-pointer flex items-center justify-between"
                            >
                              <span className="flex items-center gap-1.5">
                                <Folder className="h-3.5 w-3.5 text-amber-500" />
                                {r}
                              </span>
                              {user.role === r && (
                                <Check className="h-3.5 w-3.5 text-primary" />
                              )}
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setIsNewRoleDialogOpen(true);
                            }}
                            className="text-xs gap-2 text-accent cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Kreiraj novu ulogu...
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                    {/* Interactive Status Changer Button / Dropdown */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            disabled={updatingStatusId === user.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 ${statusConfig.badgeClass}`}
                            title="Kliknite da promenite status korisnika"
                          >
                            <StatusIcon className="h-3.5 w-3.5" />
                            <span>{statusConfig.label}</span>
                            <ChevronDown className="h-3 w-3 opacity-60 ml-0.5" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Promeni status naloga:
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          
                          {(Object.keys(STATUS_CONFIG) as UserStatus[]).map((st) => {
                            const conf = STATUS_CONFIG[st];
                            const ItemIcon = conf.icon;
                            const isCurrent = currentStatus === st;

                            return (
                              <DropdownMenuItem
                                key={st}
                                onClick={() => handleStatusChange(user, st)}
                                className="flex items-center justify-between gap-2 text-xs py-2 cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`p-1 rounded-md border ${conf.badgeClass}`}>
                                    <ItemIcon className="h-3 w-3" />
                                  </span>
                                  <div>
                                    <p className="font-semibold">{conf.label}</p>
                                    <p className="text-[10px] text-muted-foreground">{conf.description}</p>
                                  </div>
                                </div>
                                {isCurrent && <Check className="h-4 w-4 text-primary shrink-0" />}
                              </DropdownMenuItem>
                            );
                          })}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                    {/* Last Login */}
                    <TableCell className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 opacity-70" />
                        {user.lastLogin}
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-70 group-hover:opacity-100 transition-opacity text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Obriši</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Uklanjanje korisnika</AlertDialogTitle>
                            <AlertDialogDescription>
                              Da li ste sigurni da želite da uklonite nalog "{user.name}" ({user.email})?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Odustani</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDeleteUser(user.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Obriši
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal: Create New Role Dialog */}
      <Dialog open={isNewRoleDialogOpen} onOpenChange={setIsNewRoleDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-accent" />
              Nova Uloga / Grupa Korisnika
            </DialogTitle>
            <DialogDescription>
              Definišite novu korisničku ulogu ili grupu za raspodelu privilegija.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRole} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="roleName">Naziv Uloge / Grupe</Label>
              <Input 
                id="roleName"
                placeholder="npr. Moderator, Špediter, Tehničko osoblje..."
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                autoFocus
              />
            </div>

            <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">💡 Postojeće uloge:</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {allRoles.map((r) => (
                  <Badge key={r} variant="secondary" className="text-[11px] font-normal">
                    📁 {r}
                  </Badge>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsNewRoleDialogOpen(false)}>
                Odustani
              </Button>
              <Button type="submit">
                Kreiraj Ulogu
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
