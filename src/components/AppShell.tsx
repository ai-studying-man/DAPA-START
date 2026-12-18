import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ClipboardCheck, MessageCircleHeart } from 'lucide-react'
import { cn } from '../lib/cn'
import { DAPA_URLS } from '../data/onboarding'

export type AppRoute = 'home' | 'checklist' | 'talk'

interface AppShellProps {
  route: AppRoute
  onNavigate: (route: AppRoute) => void
  headerActions?: ReactNode
  footerNote?: string
  children: ReactNode
}

export function AppShell({
  route,
  onNavigate,
  headerActions,
  footerNote,
  children,
}: AppShellProps) {
  const showBack = route !== 'home'
  const showSwitcher = route !== 'home'

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      {/* Unified Sticky Translucent Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-[64px] max-w-[1040px] items-center justify-between gap-2 px-3 sm:h-[70px] sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            {showBack && (
              <button
                type="button"
                onClick={() => onNavigate('home')}
                aria-label="메인으로 이동"
                title="메인으로"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="group flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 text-left transition-opacity hover:opacity-90"
            >
              <img
                src={`${import.meta.env.BASE_URL}dapa-logo.svg`}
                alt="방위사업청"
                className={cn(
                  'h-7 w-auto shrink-0 sm:h-8',
                  showBack && 'hidden sm:block',
                )}
              />
              <div className="min-w-0 leading-tight">
                <div className="flex items-baseline gap-1 text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-[17px]">
                  <span className="text-brand-600">DAPA</span>
                  <span>START</span>
                </div>
                <div className="hidden truncate text-[11.5px] font-medium text-slate-500 sm:block">
                  새로운 시작, 우리가 도울게요
                </div>
              </div>
            </button>
          </div>

          {headerActions && (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {headerActions}
            </div>
          )}
        </div>
      </header>

      {/* Unified Service Switcher with Motion layoutId */}
      {showSwitcher && (
        <div className="mx-auto w-full max-w-[1040px] px-4 pt-4 sm:px-6 sm:pt-5">
          <nav
            aria-label="서비스 이동"
            className="mx-auto grid max-w-[440px] grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-200/60 p-1"
          >
            {[
              {
                id: 'checklist' as const,
                label: '출근 체크리스트',
                icon: ClipboardCheck,
                activeText: 'text-brand-700',
              },
              {
                id: 'talk' as const,
                label: 'DAPA톡톡',
                icon: MessageCircleHeart,
                activeText: 'text-mint-700',
              },
            ].map((tab) => {
              const active = route === tab.id
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-[42px] items-center justify-center gap-2 rounded-[12px] px-3 text-[13.5px] font-bold transition-colors sm:text-[14px]',
                    active
                      ? tab.activeText
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="service-switcher-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[12px] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pt-5 pb-12 sm:px-6 sm:pt-7">
        {children}
      </main>

      {/* Unified Footer */}
      <footer className="border-t border-slate-200/70 bg-white/60">
        <div className="mx-auto flex max-w-[1040px] flex-col items-center justify-between gap-2 px-4 py-5 text-center text-[12.5px] text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <div>
            <span className="font-semibold text-slate-700">DAPA START</span> · 방위사업청 신규 직원 웰컴 행정키트 (비공식 웹앱)
            {footerNote && <span className="block text-slate-400 sm:inline sm:before:content-['·_'] sm:ml-1.5">{footerNote}</span>}
          </div>
          <div className="flex items-center gap-4">
            <a
              href={DAPA_URLS.orgChart}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-600 hover:underline"
            >
              방위사업청 조직도 ↗
            </a>
            <a
              href={DAPA_URLS.empSearch}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-600 hover:underline"
            >
              직원안내 ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
