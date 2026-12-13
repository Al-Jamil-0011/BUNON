/**
 * Tiny Supabase REST client for the storefront (no SDK → smaller, faster site).
 * Reads the two PUBLIC values from .env (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY).
 * When they are missing the site runs on the bundled demo data in src/data, so `npm run dev`
 * always works. Never put the service_role key in a VITE_ variable — it would ship to every browser.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const hasBackend = Boolean(url && key && !url.includes('YOUR-PROJECT'))

type Result<T> = { data: T | null; error: { message: string } | null }

async function call<T>(path: string, init?: RequestInit): Promise<Result<T>> {
  try {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      // Legacy "anon" keys are JWTs and also go in Authorization; new sb_publishable_ keys only in apikey.
      headers: { apikey: key!, ...(key!.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) return { data: null, error: { message: body?.message || body?.hint || `HTTP ${res.status}` } }
    return { data: body as T, error: null }
  } catch (e) {
    return { data: null, error: { message: e instanceof Error ? e.message : 'Network error' } }
  }
}

export const supabase = hasBackend
  ? {
      /** SELECT * FROM table [ORDER BY column] */
      select: <T = Record<string, unknown>>(table: string, order?: string) =>
        call<T[]>(`${table}?select=*${order ? `&order=${order}.asc` : ''}`),
      /** Call a Postgres function, e.g. place_order */
      rpc: <T = unknown>(fn: string, args: Record<string, unknown>) =>
        call<T>(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) }),
    }
  : null
