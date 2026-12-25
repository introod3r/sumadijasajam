import { getAdminSession } from "@/lib/auth/adminAuth";

export interface ContentRevision {
  id: string;
  entity_type: "page" | "event" | "news";
  entity_id: string;
  version_number: number;
  title: string;
  snapshot: any;
  author_email: string;
  created_at: string;
  summary?: string;
}

const STORAGE_PREFIX = "cms_revisions_";

export async function getRevisions(entityType: string, entityId: string): Promise<ContentRevision[]> {
  try {
    if (typeof window !== "undefined") {
      const key = `${STORAGE_PREFIX}${entityType}_${entityId}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        return JSON.parse(raw);
      }
    }
  } catch (e) {
    console.warn("Error loading revisions:", e);
  }
  return [];
}

export async function saveRevision(
  entityType: "page" | "event" | "news",
  entityId: string,
  title: string,
  snapshot: any,
  summary?: string
): Promise<ContentRevision> {
  const session = getAdminSession();
  const email = session?.user?.email || "admin@sumadijasajam.rs";
  const existing = await getRevisions(entityType, entityId);
  const version_number = existing.length + 1;

  const newRevision: ContentRevision = {
    id: `rev-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    entity_type: entityType,
    entity_id: entityId,
    version_number,
    title,
    snapshot,
    author_email: email,
    created_at: new Date().toISOString(),
    summary: summary || `Verzija #${version_number}`,
  };

  try {
    if (typeof window !== "undefined") {
      const key = `${STORAGE_PREFIX}${entityType}_${entityId}`;
      const updated = [newRevision, ...existing].slice(0, 30); // keep up to 30 revisions
      localStorage.setItem(key, JSON.stringify(updated));
    }
  } catch (e) {
    console.error("Failed to save revision:", e);
  }

  return newRevision;
}
