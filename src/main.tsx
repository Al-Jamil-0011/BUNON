import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { LanguageProvider } from './context/LanguageContext'
import { PWAProvider } from './context/PWAContext'
import { StoreProvider } from './context/StoreContext'
import { router } from './routes/router'
import { hasBackend } from './lib/supabase'
import { applyBundle, applyLiveCopy, fetchBundle, readCache, sameBundle, writeCache, type ContentBundle } from './lib/liveContent'
import './styles/index.css'

// The dashboard lives at /admin/ (a separate page). Send /admin → /admin/ before React starts.
if (/^\/admin\/?$/.test(location.pathname) && !location.pathname.endsWith('/')) location.replace('/admin/')

const root = createRoot(document.getElementById('root')!)
let rev = 0

function render() {
  root.render(
    <StrictMode>
      <LanguageProvider>
        <PWAProvider>
          <StoreProvider>
            <RouterProvider key={rev} router={router} />
          </StoreProvider>
        </PWAProvider>
      </LanguageProvider>
    </StrictMode>,
  )
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((r) => window.setTimeout(() => r(null), ms))])

async function boot() {
  if (!hasBackend) return render() // no .env yet → bundled demo data

  applyLiveCopy()
  const cached = readCache()
  const startedAt = performance.now()
  const fresh = fetchBundle().catch((e) => { console.warn('[BUNON] live content unavailable, using saved copy', e); return null })

  if (cached) {
    // Instant paint from the last visit, then refresh quietly.
    applyBundle(cached)
    render()
    const next = await fresh
    if (next && !sameBundle(cached, next)) {
      writeCache(next)
      applyBundle(next)
      // Re-mount only if the visitor has barely started (avoids jumping mid-browse); else next visit.
      if (performance.now() - startedAt < 4000) { rev++; render() }
    }
    return
  }

  const first = (await withTimeout(fresh, 2500)) as ContentBundle | null
  if (first) { writeCache(first); applyBundle(first) }
  render()
  if (!first) {
    const late = await fresh
    if (late) { writeCache(late); applyBundle(late); rev++; render() }
  }
}

void boot()
