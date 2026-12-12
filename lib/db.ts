import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logError } from "./log";
import type { Lead } from "./schemas";

const SAVE_TIMEOUT_MS = 3000;
let client: SupabaseClient | null | undefined;

function getDb(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  client =
    url && key
      ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
      : null;
  return client;
}

export function isDbConfigured(): boolean {
  return getDb() !== null;
}

/**
 * Insert one row. Saving is best effort: it never throws and never blocks the
 * demo flow for more than SAVE_TIMEOUT_MS. Insert-only RLS means no .select().
 */
async function insert(table: string, row: Record<string, unknown>): Promise<boolean> {
  const db = getDb();
  if (!db) return false;
  try {
    const result = await Promise.race([
      db.from(table).insert(row),
      new Promise<{ error: Error }>((resolve) =>
        setTimeout(
          () => resolve({ error: new Error("Supabase insert timed out") }),
          SAVE_TIMEOUT_MS,
        ),
      ),
    ]);
    if (result.error) {
      logError(`db:${table}`, result.error);
      return false;
    }
    return true;
  } catch (error) {
    logError(`db:${table}`, error);
    return false;
  }
}

export function saveSearch(search: {
  id: string;
  product: string;
  country: string;
  company: string;
}): Promise<boolean> {
  return insert("searches", {
    id: search.id,
    product: search.product,
    country: search.country,
    company: search.company || null,
  });
}

export function saveLead(searchId: string, lead: Lead): Promise<boolean> {
  return insert("leads", {
    search_id: searchId,
    url: lead.url,
    company: lead.company,
    city: lead.city,
    country: lead.country,
    sells: lead.sells,
    email: lead.email,
    phone: lead.phone,
    is_buyer: lead.isBuyer,
    fit_score: lead.fitScore,
    why_fit: lead.whyFit,
  });
}
