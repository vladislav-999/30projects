import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/main.css'

import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppShell } from './components/AppShell'
import { EditorSkeleton } from './components/EditorSkeleton'
import { NotFound } from './pages/NotFound'
import NotesPage from './pages/NotesPage'

// The editor (CodeMirror + Markdown pipeline) is only downloaded when a note is opened.
const EditorPage = lazy(() => import('./pages/EditorPage'))

const router = createBrowserRouter(
  [
    {
      element: <AppShell />,
      children: [
        { path: '/', element: <NotesPage /> },
        {
          path: '/note/:id',
          element: (
            <Suspense fallback={<EditorSkeleton />}>
              <EditorPage />
            </Suspense>
          ),
        },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  // Follows Vite's `base`, so routes work when the app lives in a sub-folder.
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
