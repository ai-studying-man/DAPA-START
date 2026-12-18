import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { cn } from '../lib/cn'

interface ResponsiveModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  badge?: string
  maxWidthClass?: string
  children: ReactNode
}

export function ResponsiveModal({
  open,
  onClose,
  title,
  subtitle,
  badge = 'DAPA START',
  maxWidthClass = 'md:max-w-[520px]',
  children,
}: ResponsiveModalProps) {
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[3px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, y: 28, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={cn(
              'relative z-10 flex w-full flex-col overflow-hidden bg-white text-slate-900',
              'max-h-[90dvh] rounded-t-[26px] md:max-h-[86dvh] md:rounded-[24px]',
              'shadow-[var(--shadow-modal)] border border-slate-200/70',
              maxWidthClass,
            )}
          >
            {/* Mobile bottom-sheet grab handle */}
            <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
              <div className="h-1 w-10 rounded-full bg-slate-300/80" />
            </div>

            {/* Sticky Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 pt-3 pb-4 md:px-6 md:pt-5">
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-[0.1em] text-brand-600 uppercase">
                  {badge}
                </div>
                <h2 className="mt-1 text-[20px] font-bold leading-snug tracking-tight text-slate-900">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="닫기"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="thin-scroll flex-1 overflow-y-auto px-5 pt-4 pb-6 md:px-6 md:pt-5 md:pb-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
