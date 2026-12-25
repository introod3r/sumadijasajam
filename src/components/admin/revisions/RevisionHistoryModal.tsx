import React, { useState, useEffect } from "react";
import { 
  getRevisions, 
  ContentRevision 
} from "@/lib/api/revisions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, RotateCcw, Clock, User, Check, Eye } from "lucide-react";
import { toast } from "sonner";

interface RevisionHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: "page" | "event" | "news";
  entityId: string;
  onRestore: (snapshot: any) => void;
}

export function RevisionHistoryModal({
  open,
  onOpenChange,
  entityType,
  entityId,
  onRestore,
}: RevisionHistoryModalProps) {
  const [revisions, setRevisions] = useState<ContentRevision[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRevision, setSelectedRevision] = useState<ContentRevision | null>(null);

  useEffect(() => {
    if (open && entityId) {
      loadRevisions();
    }
  }, [open, entityId]);

  const loadRevisions = async () => {
    setIsLoading(true);
    const data = await getRevisions(entityType, entityId);
    setRevisions(data);
    setIsLoading(false);
  };

  const handleRestore = (rev: ContentRevision) => {
    onRestore(rev.snapshot);
    onOpenChange(false);
    toast.success(`Vraćena verzija #${rev.version_number}`, {
      description: `Sadržaj je uspešno ažuriran na stanje od ${new Date(rev.created_at).toLocaleString("sr-RS")}.`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader className="border-b pb-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <DialogTitle className="text-base font-bold">Istorija Revizija & Verzije</DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Pregledajte prethodne verzije ovog sadržaja i vratite stanje jednim klikom.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-3 space-y-3">
          {isLoading ? (
            <p className="text-xs text-muted-foreground text-center py-8">Učitavanje revizija...</p>
          ) : revisions.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <History className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs font-semibold">Nema prethodnih sačuvanih verzija.</p>
              <p className="text-[11px] mt-1">Svaki put kada sačuvate izmene, kreiraće se nova tačka za vraćanje.</p>
            </div>
          ) : (
            <div className="divide-y border rounded-lg overflow-hidden bg-card">
              {revisions.map((rev, idx) => {
                const dateStr = new Date(rev.created_at).toLocaleString("sr-RS", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });
                const isLatest = idx === 0;

                return (
                  <div
                    key={rev.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-muted/30 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs">Verzija #{rev.version_number}</span>
                        {isLatest && (
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                            Trenutna verzija
                          </Badge>
                        )}
                        <span className="text-[11px] text-muted-foreground font-mono">
                          {rev.summary}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{dateStr}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{rev.author_email}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs gap-1.5 cursor-pointer"
                        onClick={() => handleRestore(rev)}
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-accent" />
                        <span>Vrati ovu verziju</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
