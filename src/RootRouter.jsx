import { lazy, Suspense } from 'react'

const App = lazy(() => import('./App.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function RootRouter() {
  const pathname = window.location.pathname
  const isHomeRoute = pathname === '/' || pathname === '/index.html'

  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            background: '#050505',
          }}
        />
      }
    >
      {isHomeRoute ? <App /> : <NotFound />}
    </Suspense>
  )
}

export default RootRouter
