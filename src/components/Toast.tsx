import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CheckCircle2, Info } from 'lucide-react'

export interface ToastMessage {
  id: number
  text: string
  tone?: 'success' | 'info'
}

export function ToastViewport({ toast }: { toast: ToastMessage | null }) {
  const prefersReduced = useReducedMotion()

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="inline-flex max-w-[92vw] items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/92 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_12px_32px_rgba(15,23,42,0.28)] backdrop-blur-md"
          >
            {toast.tone === 'info' ? (
              <Info className="h-4 w-4 shrink-0 text-sky-300" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <span className="truncate">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
