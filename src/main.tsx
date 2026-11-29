import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { PWAProvider } from './context/PWAContext'
import { StoreProvider } from './context/StoreContext'
import { router } from './routes/router'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PWAProvider>
      <StoreProvider>
        <RouterProvider router={router} />
      </StoreProvider>
    </PWAProvider>
  </StrictMode>,
)
