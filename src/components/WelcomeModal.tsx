import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, RotateCcw, X } from 'lucide-react'
import { cn } from '../lib/cn'

interface WelcomeModalProps {
  open: boolean
  onClose: () => void
}

const SLIDES = [
  {
    src: 'arrival-1.webp',
    alt: '방위사업청에 첫 출근하는 신규 직원을 따뜻하게 맞이하는 모습',
  },
  {
    src: 'arrival-2.webp',
    alt: '부서장이 신규 직원에게 웰컴 행정 키트를 건네는 모습',
  },
  {
    src: 'arrival-3.webp',
    alt: '동료들이 박수로 신규 직원의 시작을 응원하는 모습',
  },
]

const QUESTIONS = [
  { num: '01', text: '은 어디서 신청하는지,', highlight: '공무원증', before: '' },
  { num: '02', text: '이 필요한지,', highlight: '계정', before: '업무를 시작하려면 어떤 ' },
  { num: '03', text: '은 무엇인지.', highlight: '복지 혜택', before: '나에게 제공되는 ' },
]

export function WelcomeModal({ open, onClose }: WelcomeModalProps) {
  const prefersReduced = useReducedMotion()
  const [slide, setSlide] = useState(0)
  const [cycleKey, setCycleKey] = useState(0)
  const [finished, setFinished] = useState(false)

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

  useEffect(() => {
    if (!open) return
    setSlide(0)
    setFinished(false)
    if (prefersReduced) {
      setFinished(true)
      return
    }
    const t1 = window.setTimeout(() => setSlide(1), 3500)
    const t2 = window.setTimeout(() => setSlide(2), 7000)
    const t3 = window.setTimeout(() => setFinished(true), 10800)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [open, cycleKey, prefersReduced])

  const replay = () => {
    setCycleKey((k) => k + 1)
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-warm-50/95 p-0 backdrop-blur-xs sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-heading"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.985 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid h-dvh w-full max-w-[1080px] grid-cols-1 overflow-y-auto bg-[#FFFDF9] sm:h-auto sm:max-h-[92dvh] sm:rounded-[30px] sm:border sm:border-amber-900/10 sm:shadow-[0_28px_80px_rgba(92,56,28,0.14)] lg:grid-cols-[50%_50%] lg:overflow-hidden"
          >
            {/* Explicit top-right close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="환영 화면 닫기"
              className="absolute top-3.5 right-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-slate-600 shadow-xs ring-1 ring-slate-200/80 backdrop-blur-xs transition-colors hover:bg-white hover:text-slate-900 active:scale-95"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left Full-Bleed Visual Story Column (no letterboxing) */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-amber-950/10 lg:aspect-auto lg:min-h-[560px]">
              <AnimatePresence mode="sync">
                <motion.img
                  key={`${cycleKey}-${slide}`}
                  src={`${import.meta.env.BASE_URL}${SLIDES[slide].src}`}
                  alt={SLIDES[slide].alt}
                  initial={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 0, scale: slide === 1 ? 1.02 : 1.08 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, scale: slide === 1 ? 1.07 : 1.0 }
                  }
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 0.9, ease: 'easeInOut' },
                    scale: { duration: 4.5, ease: 'easeOut' },
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
              </AnimatePresence>

              {/* Soft bottom gradient for depth and readability */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/55 via-slate-950/15 to-transparent"
                aria-hidden="true"
              />

              {/* Subtle golden ribbon SVG draw on final slide */}
              <svg
                viewBox="0 0 600 94"
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-0 z-10 w-full drop-shadow-[0_1px_4px_rgba(120,62,18,0.55)]"
              >
                <motion.path
                  key={`ribbon-${cycleKey}`}
                  d="M-3 68 C80 80 153 18 238 54 S331 84 302 52 C240 -20 226 60 302 52 C384 39 356 -15 302 52 Q275 84 258 74 C286 94 309 21 360 54 S484 87 511 55 C533 27 501 23 506 45 C499 18 461 34 511 55 Q555 71 604 40"
                  fill="none"
                  stroke="#FFDF99"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ pathLength: prefersReduced ? 1 : 0, opacity: prefersReduced ? 0.9 : 0 }}
                  animate={
                    slide === 2 || prefersReduced
                      ? { pathLength: 1, opacity: 0.95 }
                      : { pathLength: 0, opacity: 0 }
                  }
                  transition={{ duration: 2.6, ease: 'easeInOut' }}
                />
              </svg>

              {/* Interactive Slide Dots */}
              <div className="absolute bottom-3.5 left-4 z-20 flex items-center gap-1.5">
                {SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlide(idx)}
                    aria-label={`${idx + 1}번째 환영 장면 보기`}
                    className={cn(
                      'h-2 rounded-full transition-all',
                      slide === idx
                        ? 'w-6 bg-white shadow-xs'
                        : 'w-2 bg-white/50 hover:bg-white/80',
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Right Editorial Welcome Note */}
            <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-10 lg:px-12">
              <div className="text-[12.5px] font-extrabold tracking-[0.16em] text-brand-700 uppercase">
                DAPA START
              </div>

              <h1
                id="welcome-heading"
                className="mt-3 text-[24px] font-extrabold leading-[1.32] tracking-[-0.035em] text-slate-900 sm:text-[31px]"
              >
                방위사업청의 새로운 가족이
                <br />
                되신 것을 환영합니다.
              </h1>

              <div className="mt-6 space-y-2.5">
                {QUESTIONS.map((q, idx) => (
                  <motion.div
                    key={`${cycleKey}-${q.num}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: prefersReduced ? 0 : 0.25 + idx * 0.45,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex items-center gap-3 rounded-2xl bg-warm-100/90 px-4 py-3 text-[14.5px] text-slate-700 sm:text-[15.5px]"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11.5px] font-bold text-amber-800 shadow-2xs tabular-nums">
                      {q.num}
                    </span>
                    <span>
                      {q.before}
                      <strong className="font-bold text-brand-900">{q.highlight}</strong>
                      {q.text}
                    </span>
                  </motion.div>
                ))}
              </div>

              <p className="mt-6 text-[15.5px] font-bold text-brand-900 sm:text-[16.5px]">
                <span className="highlight-mark px-0.5">
                  당신의 첫 출근을 맞이해 줄 웰컴 행정키트
                </span>
              </p>

              {/* Action Controls — Never auto-closes abruptly */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-[15.5px] font-bold text-white shadow-[0_8px_20px_rgba(27,95,214,0.28)] transition-all hover:bg-brand-700 active:scale-[0.98]"
                >
                  <span>바로 시작하기</span>
                  <ArrowRight className="h-4.5 w-4.5" />
                </button>
                {finished && !prefersReduced && (
                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[14px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>다시 보기</span>
                  </button>
                )}
              </div>

              {/* Non-destructive visual progress indicator */}
              {!prefersReduced && (
                <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-amber-900/10">
                  <motion.div
                    key={`bar-${cycleKey}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 10.8, ease: 'linear' }}
                    className="h-full origin-left rounded-full bg-brand-500/75"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
