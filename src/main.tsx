import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import './index.css'
import App from './App.tsx'
import { startAnalytics } from './lib/analytics.ts'
import { normalizeRoute } from './routes.ts'

document.documentElement.setAttribute('data-mounted', '')
const root = document.getElementById('root')!
const route = normalizeRoute(window.location.pathname)
const app = (
  <StrictMode>
    <App route={route} />
  </StrictMode>
)

// The production build ships prerendered markup (scripts/prerender.mjs), so
// hydrate it. In `yarn dev` the root is empty and the app renders client-side.
if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}

window.setTimeout(() => startAnalytics(route), 0)
