import { ChecklistAccess, type Profile } from './components/ChecklistAccess'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HelpCircle, Phone, Play } from 'lucide-react'
import { AppShell, type AppRoute } from './components/AppShell'
import { WelcomeModal } from './components/WelcomeModal'
import { ToastViewport, type ToastMessage } from './components/Toast'
import { LandingPage } from './pages/LandingPage'
import { ChecklistPage } from './pages/ChecklistPage'
import { TalkPage } from './pages/TalkPage'
import { useChecklist } from './hooks/useChecklist'

function parseRouteFromLocation(): AppRoute {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  let path = window.location.pathname
  if (base && path.startsWith(base)) {
    path = path.slice(base.length)
  }
  const clean = path.replace(/^\/+|\/+$/g, '').toLowerCase()
  if (clean.startsWith('checklist')) return 'checklist'
  if (clean.startsWith('talk')) return 'talk'
  return 'home'
}

function buildUrlForRoute(route: AppRoute): string {
  const base = import.meta.env.BASE_URL
  if (route === 'home') return base
  return `${base}${route}/`
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  home: 'DAPA START · 첫 출근 행정 키트',
  checklist: '출근 체크리스트 · DAPA START',
  talk: 'DAPA톡톡 · DAPA START',
}

export function App() {
  const prefersReduced = useReducedMotion()
  const [route, setRoute] = useState<AppRoute>(parseRouteFromLocation)
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    const initial = parseRouteFromLocation()
    const playParam = new URLSearchParams(window.location.search).get('play') === '1'
    return initial === 'home' || playParam
  })
  const closeWelcome = useCallback(() => setWelcomeOpen(false), [])
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    setToast({ id: Date.now(), text, tone })
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, 2200)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const checklist = useChecklist()
  const [profile,setProfile] = useState<Profile | null>()
  const displayName = profile ? profile.name + '님의' : profile === null ? '게스트의' : '나의'

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next)
    const targetUrl = buildUrlForRoute(next)
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ route: next }, '', targetUrl)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  useEffect(() => {
    document.title = ROUTE_TITLES[route]
  }, [route])

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const headerActions =
    route === 'home' ? (
      <button
        type="button"
        onClick={() => setWelcomeOpen(true)}
        aria-label="환영 애니메이션 다시 보기"
        title="환영 애니메이션 다시 보기"
        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-50 px-3 text-[13px] font-bold text-brand-700 transition-colors hover:bg-brand-100 active:scale-95"
      >
        <Play className="h-3.5 w-3.5 fill-current" />
        <span>환영 영상</span>
      </button>
    ) : route === 'checklist' ? (
      <>
        <button
          type="button"
          onClick={() => setDirectoryOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-50 px-2.5 text-[12.5px] font-bold text-brand-700 transition-colors hover:bg-brand-100 active:scale-95 sm:px-3.5 sm:text-[13px]"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">연락처</span>
        </button>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 text-[12.5px] font-bold text-slate-700 transition-colors hover:bg-slate-50 active:scale-95 sm:px-3.5 sm:text-[13px]"
        >
          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">이용 안내</span>
        </button>
      </>
    ) : null

  const footerNote =
    route === 'checklist'
      ? checklist.storageAvailable
        ? '진행 상황은 이 브라우저에만 저장돼요'
        : '저장이 제한되어 창을 닫으면 기록이 사라져요'
      : undefined

  return (
    <>
      <WelcomeModal open={welcomeOpen} onClose={closeWelcome} />

      {route === 'checklist' && profile === undefined && !welcomeOpen && (
        <ChecklistAccess guest={checklist.data} onCancel={() => navigate('home')}
          onSelect={(next, move) => {
            checklist.select(next?.key, move)
            setProfile(next)
          }} />
      )}
      <AppShell
        route={route}
        onNavigate={navigate}
        headerActions={headerActions}
        footerNote={footerNote}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {route === 'home' && (
              <LandingPage displayName={displayName} onNavigate={navigate} />
            )}

            {route === 'checklist' && profile !== undefined && (
              <ChecklistPage
                displayName={displayName}
                saved={checklist.storageAvailable}
                switchProfile={() => {
                  checklist.select()
                  setProfile(undefined)
                }}
                getState={checklist.getState}
                getSteps={checklist.getSteps}
                toggleStep={checklist.toggleStep}
                setTaskState={checklist.setTaskState}
                resetAll={checklist.resetAll}
                summary={checklist.summary}
                directoryOpen={directoryOpen}
                onCloseDirectory={() => setDirectoryOpen(false)}
                helpOpen={helpOpen}
                onCloseHelp={() => setHelpOpen(false)}
                onToast={showToast}
              />
            )}

            {route === 'talk' && <TalkPage onToast={showToast} />}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <ToastViewport toast={toast} />
    </>
  )
}

export default App
