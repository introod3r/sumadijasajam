import { createFileRoute } from "@tanstack/react-router";
import React, { useState, useEffect, useMemo } from "react";
import { getAuditLogs, AuditLogEntry, AuditAction } from "@/lib/api/audit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  RotateCcw, 
  Calendar, 
  FileText, 
  User, 
  Palette, 
  Images, 
  Eye, 
  CheckCircle2, 
  Trash2, 
  Clock,
  Sparkles
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/audit-logs")({
  head: () => ({
    meta: [
      { title: "Dnevnik aktivnosti (Audit Logs) — Šumadija Sajam CMS" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuditLogsPage,
});

const ACTION_CONFIG: Record<AuditAction, { label: string; color: string }> = {
  CREATE: { label: "Kreirano", color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  UPDATE: { label: "Ažurirano", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  DELETE: { label: "Obrisano", color: "bg-rose-500/10 text-rose-600 border-rose-500/20" },
  STATUS_CHANGE: { label: "Promena statusa", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  AUTH_LOGIN: { label: "Prijava na sistem", color: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  AUTH_LOGOUT: { label: "Odjava sa sistema", color: "bg-neutral-500/10 text-neutral-600 border-neutral-500/20" },
  THEME_UPDATE: { label: "Izmena teme", color: "bg-teal-500/10 text-teal-600 border-teal-500/20" },
  MEDIA_UPLOAD: { label: "Upload fajla", color: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20" },
};

function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("ALL");
  const [selectedEntity, setSelectedEntity] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    const data = await getAuditLogs();
    setLogs(data);
    setIsLoading(false);
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Action filter
      if (selectedAction !== "ALL" && log.action !== selectedAction) return false;
      // Entity filter
      if (selectedEntity !== "ALL" && log.entity_type !== selectedEntity) return false;
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (log.entity_name || "").toLowerCase();
        const user = (log.user_email || "").toLowerCase();
        const act = (log.action || "").toLowerCase();
        return name.includes(q) || user.includes(q) || act.includes(q);
      }
      return true;
    });
  }, [logs, selectedAction, selectedEntity, searchQuery]);

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-display font-bold tracking-tight">Dnevnik Aktivnosti (Audit Log)</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {logs.length} zapisa
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            Hronološki pregled svih administratorskih izmena, prijava i aktivnosti na sistemu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchLogs} className="gap-2">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Osveži</span>
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border bg-card text-card-foreground">
          <span className="text-[11px] font-bold uppercase text-muted-foreground">Ukupno Akcija</span>
          <p className="text-2xl font-bold font-display mt-1">{logs.length}</p>
        </div>
        <div className="p-4 rounded-xl border bg-card text-card-foreground">
          <span className="text-[11px] font-bold uppercase text-emerald-600">Kreirano</span>
          <p className="text-2xl font-bold font-display mt-1">
            {logs.filter((l) => l.action === "CREATE").length}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-card text-card-foreground">
          <span className="text-[11px] font-bold uppercase text-blue-600">Ažurirano</span>
          <p className="text-2xl font-bold font-display mt-1">
            {logs.filter((l) => l.action === "UPDATE" || l.action === "STATUS_CHANGE").length}
          </p>
        </div>
        <div className="p-4 rounded-xl border bg-card text-card-foreground">
          <span className="text-[11px] font-bold uppercase text-purple-600">Prijave</span>
          <p className="text-2xl font-bold font-display mt-1">
            {logs.filter((l) => l.action === "AUTH_LOGIN").length}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-muted/40 p-3 rounded-lg border">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pretraži po nazivu entiteta, korisniku..."
            className="pl-9 bg-background h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={selectedAction} onValueChange={setSelectedAction}>
            <SelectTrigger className="w-full sm:w-44 bg-background h-9 text-xs">
              <SelectValue placeholder="Sve akcije" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Sve akcije</SelectItem>
              <SelectItem value="CREATE">Kreiranja</SelectItem>
              <SelectItem value="UPDATE">Izmene</SelectItem>
              <SelectItem value="STATUS_CHANGE">Promena statusa</SelectItem>
              <SelectItem value="THEME_UPDATE">Izmene teme</SelectItem>
              <SelectItem value="AUTH_LOGIN">Prijave</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedEntity} onValueChange={setSelectedEntity}>
            <SelectTrigger className="w-full sm:w-40 bg-background h-9 text-xs">
              <SelectValue placeholder="Svi moduli" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Svi moduli</SelectItem>
              <SelectItem value="event">Događaji</SelectItem>
              <SelectItem value="news">Vesti</SelectItem>
              <SelectItem value="page">Stranice</SelectItem>
              <SelectItem value="theme">Tema</SelectItem>
              <SelectItem value="auth">Autentifikacija</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="border rounded-lg bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[180px] text-xs">Vreme i Datum</TableHead>
              <TableHead className="w-[160px] text-xs">Akcija</TableHead>
              <TableHead className="text-xs">Predmet izmene (Entitet)</TableHead>
              <TableHead className="w-[200px] text-xs">Korisnik</TableHead>
              <TableHead className="w-[80px] text-right text-xs">Detalji</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground text-xs">
                  Učitavanje zapisa...
                </TableCell>
              </TableRow>
            ) : filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground text-xs">
                  Nema pronađenih audit zapisa.
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => {
                const conf = ACTION_CONFIG[log.action] || { label: log.action, color: "bg-muted text-foreground" };
                const dateFormatted = new Date(log.created_at).toLocaleString("sr-RS", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                });

                return (
                  <TableRow key={log.id} className="hover:bg-muted/30">
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        <span>{dateFormatted}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className={`text-[11px] font-semibold ${conf.color}`}>
                        {conf.label}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground">
                          {log.entity_name}
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase font-mono bg-muted px-1.5 py-0.2 rounded">
                          {log.entity_type}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        <span>{log.user_email}</span>
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 cursor-pointer"
                        onClick={() => setSelectedLog(log)}
                        title="Pogledaj detalje"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Details Dialog */}
      <Dialog open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Detalji Audit Zapisa</DialogTitle>
            <DialogDescription className="text-xs">
              Kompletan pregled zabeležene aktivnosti
            </DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-muted/40 p-3 rounded-md">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Akcija</span>
                  <p className="font-semibold mt-0.5">{selectedLog.action}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Modul</span>
                  <p className="font-semibold mt-0.5 capitalize">{selectedLog.entity_type}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Korisnik</span>
                  <p className="font-semibold mt-0.5">{selectedLog.user_email}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Vreme</span>
                  <p className="font-semibold mt-0.5 font-mono">{new Date(selectedLog.created_at).toLocaleString("sr-RS")}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Predmet (Naziv)</span>
                <p className="text-sm font-bold mt-0.5">{selectedLog.entity_name}</p>
              </div>

              {selectedLog.details && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">JSON Podaci / Izmene</span>
                  <pre className="mt-1 p-3 bg-neutral-900 text-neutral-100 rounded-md text-[11px] font-mono overflow-x-auto max-h-48">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
