import { Suspense, lazy, useEffect, useRef } from 'react'
import BottomNav from './components/BottomNav.jsx'
import OfflineBanner from './components/OfflineBanner.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import OnboardingSkeleton from './pages/OnboardingSkeleton.jsx'
import { useToast } from './components/ui/index.js'
import { useData } from './store/AppStore.jsx'
import { ROUTES } from './routes.js'
import { navigate, usePath } from './utils/router.js'
import { applyUpdate } from './utils/pwa.js'
import useAchievements from './hooks/useAchievements.js'
import useReminders from './hooks/useReminders.js'

const Onboarding = lazy(() => import('./pages/Onboarding.jsx'))

export default function App() {
  const { profile } = useData()
  const path = usePath()
  const toast = useToast()
  const mainRef = useRef(null)
  useAchievements()
  useReminders()
  const route = ROUTES.find((r) => r.path === path)

  useEffect(() => { if (!route) navigate('/', { replace: true }) }, [route])
  useEffect(() => {
    if (route) document.title = route.title + ' - Water Intake Tracker'
    if (mainRef.current) mainRef.current.focus({ preventScroll: true })
  }, [route])
  useEffect(() => {
    const on = (e) => toast.info('A new version is ready.', { duration: 0, action: { label: 'Update', onClick: () => applyUpdate(e.detail) } })
    window.addEventListener('wt:update', on)
    return () => window.removeEventListener('wt:update', on)
  }, [toast])

  if (!profile.onboarded) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<OnboardingSkeleton />}><Onboarding /></Suspense>
      </ErrorBoundary>
    )
  }
  const r = route || ROUTES[0]
  const Page = r.Page
  const Fallback = r.Skeleton
  return (
    <div className="app">
      <main ref={mainRef} tabIndex={-1} key={r.path} className="page page-enter">
        <ErrorBoundary>
          <Suspense fallback={<Fallback />}><Page /></Suspense>
        </ErrorBoundary>
      </main>
      <OfflineBanner />
      <BottomNav routes={ROUTES} path={path} />
    </div>
  )
}
