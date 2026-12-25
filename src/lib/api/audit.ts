import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/lib/auth/adminAuth";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "STATUS_CHANGE"
  | "AUTH_LOGIN"
  | "AUTH_LOGOUT"
  | "THEME_UPDATE"
  | "MEDIA_UPLOAD";

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  entity_type: "event" | "news" | "page" | "partner" | "gallery" | "user" | "theme" | "auth" | "media";
  entity_id?: string;
  entity_name: string;
  user_email: string;
  details?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

const STORAGE_KEY = "cms_audit_logs";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "log-1",
    action: "THEME_UPDATE",
    entity_type: "theme",
    entity_name: "Podešavanja Teme",
    user_email: "admin@sumadijasajam.rs",
    details: { changes: "Ažurirane primarne boje i zaobljenost elemenata" },
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: "log-2",
    action: "AUTH_LOGIN",
    entity_type: "auth",
    entity_name: "Prijava Administratora",
    user_email: "admin@sumadijasajam.rs",
    details: { duration: "20 min sesija" },
    created_at: new Date(Date.now() - 1000 * 60 * 500).toISOString(),
  },
];

function mapDbRowToEntry(row: any): AuditLogEntry {
  const state = row.new_state || {};
  return {
    id: row.id,
    action: row.action as AuditAction,
    entity_type: (row.resource_type || "page") as AuditLogEntry["entity_type"],
    entity_id: row.resource_id || state.entity_id || undefined,
    entity_name: state.entity_name || row.resource_type || "Zapis",
    user_email: state.user_email || "admin@sumadijasajam.rs",
    details: state.details || undefined,
    ip_address: row.ip_address || undefined,
    created_at: row.timestamp || new Date().toISOString(),
  };
}

export async function getAuditLogs(): Promise<AuditLogEntry[]> {
  // Try Supabase first (returns rows once authenticated with system:admin permission)
  try {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("id, action, resource_type, resource_id, new_state, timestamp, ip_address")
      .order("timestamp", { ascending: false })
      .limit(200);

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map(mapDbRowToEntry);
    }
  } catch (e) {
    console.warn("Supabase audit_logs read fallback:", e);
  }

  // Fallback to localStorage audit trail (populated on every action while RLS blocks anon SELECT)
  try {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
      return INITIAL_AUDIT_LOGS;
    }
  } catch (e) {
    console.warn("Audit logs load error:", e);
  }
  return INITIAL_AUDIT_LOGS;
}

export async function logAuditEvent(
  entry: Omit<AuditLogEntry, "id" | "created_at" | "user_email"> & { user_email?: string }
): Promise<void> {
  const session = getAdminSession();
  const email = entry.user_email || session?.user?.email || "admin@sumadijasajam.rs";
  const userId = session?.user?.id && UUID_REGEX.test(session.user.id) ? session.user.id : null;
  const resourceId = entry.entity_id && UUID_REGEX.test(entry.entity_id) ? entry.entity_id : null;

  const newLog: AuditLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action: entry.action,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    entity_name: entry.entity_name,
    user_email: email,
    details: entry.details,
    created_at: new Date().toISOString(),
  };

  try {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      const logs: AuditLogEntry[] = raw ? JSON.parse(raw) : INITIAL_AUDIT_LOGS;
      const updated = [newLog, ...logs].slice(0, 200);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }

    // Insert into real public.audit_logs schema (user_id, action, resource_type, resource_id, new_state)
    const { error } = await supabase.from("audit_logs").insert([
      {
        user_id: userId,
        action: newLog.action,
        resource_type: newLog.entity_type,
        resource_id: resourceId,
        new_state: {
          entity_name: newLog.entity_name,
          entity_id: newLog.entity_id || null,
          user_email: newLog.user_email,
          details: newLog.details || null,
        },
      },
    ]);
    if (error) {
      console.warn("Supabase audit_logs insert warning:", error.message);
    }
  } catch (e) {
    console.error("Failed to write audit log:", e);
  }
}
