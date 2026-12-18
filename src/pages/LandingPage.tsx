import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MessageCircleHeart,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { BlurFade } from '../components/MotionPrimitives'
import type { AppRoute } from '../components/AppShell'

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void
  completedCount: number
  activeTotal: number
  percent: number
}

export function LandingPage({
  onNavigate,
  completedCount,
  activeTotal,
  percent,
}: LandingPageProps) {
  const prefersReduced = useReducedMotion()

  return (
    <div className="mx-auto max-w-[660px] space-y-5 py-2 sm:py-5">
      {/* Warm Modern Hero Card */}
      <BlurFade delay={0.02}>
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#143D99] via-[#1B5FD6] to-[#3B82F6] p-7 text-white shadow-[var(--shadow-hero)] sm:p-9">
          {/* Subtle organic depth glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-sky-300/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-10 h-52 w-52 rounded-full bg-blue-950/30 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="max-w-[360px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[12px] font-bold tracking-wide text-blue-50 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                신규·전입 직원 웰컴키트
              </span>
              <h1 className="mt-4 text-[28px] font-extrabold leading-[1.24] tracking-[-0.04em] sm:text-[36px]">
                첫 출근,
                <br />
                따뜻한 시작
              </h1>
              <p className="mt-3 text-[14.5px] leading-relaxed text-blue-100/95 sm:text-[15.5px]">
                복잡한 첫날 행정 절차부터 선배들의 실전 꿀팁까지
                <br className="hidden sm:inline" /> 한 곳에서 차근차근 준비해 보세요.
              </p>

              {completedCount > 0 && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur-xs tabular-nums">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  현재 {completedCount} / {activeTotal}건 완료 ({percent}%)
                </div>
              )}
            </div>

            {/* Signature Welcome Gift Box Illustration */}
            <motion.svg
              viewBox="0 0 220 220"
              aria-hidden="true"
              animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[120px] shrink-0 rotate-6 drop-shadow-[0_14px_24px_rgba(10,30,100,0.32)] sm:w-[170px]"
            >
              <defs>
                <linearGradient id="kit-ice" x2=".65" y2="1">
                  <stop stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#BBDDFF" />
                </linearGradient>
                <linearGradient id="kit-silk" x2=".25" y2="1">
                  <stop stopColor="#FFF2AC" />
                  <stop offset=".6" stopColor="#FFCA60" />
                  <stop offset="1" stopColor="#F89331" />
                </linearGradient>
                <path
                  id="kit-star"
                  d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12"
                />
              </defs>
              <ellipse cx="112" cy="192" rx="63" ry="10" fill="#09289C" opacity=".3" />
              <g>
                <path fill="#719FE5" d="M44 103L117 83 180 99 106 126Z" />
                <path
                  fill="url(#kit-ice)"
                  d="M44 103L106 121 106 191 49 171Q44 170 44 164Z"
                />
                <path
                  fill="#8ABAFF"
                  d="M106 121L180 99V162Q180 168 174 170L106 191Z"
                />
                <path fill="url(#kit-silk)" d="M65 109L84 114V183L65 176Z" />
                <path fill="#FFA83E" d="M132 113L153 107V176L132 183Z" />
                <motion.g
                  style={{ transformOrigin: '110px 82px' }}
                  animate={
                    prefersReduced
                      ? undefined
                      : { y: [0, -10, 0], rotate: [0, -4, 0] }
                  }
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    repeatDelay: 2.5,
                    ease: 'easeInOut',
                  }}
                >
                  <path fill="#FFFFFF" d="M37 84L115 63 187 81 105 105Z" />
                  <path fill="url(#kit-ice)" d="M37 84L105 104V129L37 108Z" />
                  <path fill="#ACCFFF" d="M105 104L187 81V105L105 129Z" />
                  <path
                    fill="url(#kit-silk)"
                    d="M60 91L140 69 160 74 82 97V122L60 115ZM64 77L86 71 158 90V114L134 121V96Z"
                  />
                  <path
                    fill="#D87B23"
                    stroke="url(#kit-silk)"
                    strokeWidth="10"
                    d="M111 82C20 91 66 6 111 82C154 6 207 84 111 82Z"
                  />
                  <rect
                    x="99"
                    y="66"
                    width="25"
                    height="22"
                    rx="9"
                    fill="url(#kit-silk)"
                  />
                </motion.g>
              </g>
              <g fill="#FFF8D5">
                <use href="#kit-star" x="34" y="48" />
                <use href="#kit-star" x="192" y="134" />
                <use href="#kit-star" x="173" y="27" />
                <circle cx="26" cy="139" r="4" />
                <circle cx="130" cy="22" r="3" />
              </g>
            </motion.svg>
          </div>
        </section>
      </BlurFade>

      {/* Two Primary Entry Cards */}
      <div className="grid gap-3.5">
        <BlurFade delay={0.08}>
          <button
            type="button"
            onClick={() => onNavigate('checklist')}
            className="group flex w-full items-center gap-4 rounded-[22px] border border-slate-200/80 bg-white p-5 text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[var(--shadow-card-hover)] active:scale-[0.99] sm:p-6"
          >
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-transform duration-200 group-hover:scale-105">
              <ClipboardCheck className="h-6.5 w-6.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-[18px]">
                  D-DAY 출근 체크리스트
                </h2>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11.5px] font-bold text-brand-700 tabular-nums">
                  {completedCount}/{activeTotal} 완료
                </span>
              </div>
              <p className="mt-1 text-[13.5px] text-slate-500 sm:text-[14px]">
                포털 계정, 공무원증, 인증서, 주차 등 첫날 필수 6가지 행정 업무
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:bg-brand-600 group-hover:text-white">
              <ArrowRight className="h-4.5 w-4.5" />
            </div>
          </button>
        </BlurFade>

        <BlurFade delay={0.14}>
          <button
            type="button"
            onClick={() => onNavigate('talk')}
            className="group flex w-full items-center gap-4 rounded-[22px] border border-slate-200/80 bg-white p-5 text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-mint-100 hover:shadow-[var(--shadow-card-hover)] active:scale-[0.99] sm:p-6"
          >
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-mint-600 transition-transform duration-200 group-hover:scale-105">
              <MessageCircleHeart className="h-6.5 w-6.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[17px] font-extrabold tracking-tight text-slate-900 sm:text-[18px]">
                  DAPA톡톡
                </h2>
                <span className="rounded-full bg-mint-50 px-2.5 py-0.5 text-[11.5px] font-bold text-mint-700">
                  익명 자유게시판
                </span>
              </div>
              <p className="mt-1 text-[13.5px] text-slate-500 sm:text-[14px]">
                먼저 온 직원들이 나누는 청사 생활 꿀팁과 실무 노하우
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:bg-mint-600 group-hover:text-white">
              <ArrowRight className="h-4.5 w-4.5" />
            </div>
          </button>
        </BlurFade>
      </div>

      {/* Subtle Trust / Feature Strip */}
      <BlurFade delay={0.2}>
        <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
          {[
            { icon: ShieldCheck, label: '로그인 불필요', sub: '브라우저 안전 저장' },
            { icon: Smartphone, label: '모바일 최적화', sub: '홈 화면 앱 지원' },
            { icon: CheckCircle2, label: '공식 연락처', sub: '원클릭 전화 연결' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/70 bg-white/80 px-2.5 py-3.5"
              >
                <Icon className="mx-auto h-4.5 w-4.5 text-brand-600" />
                <div className="mt-1.5 text-[12.5px] font-bold text-slate-800">
                  {item.label}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">{item.sub}</div>
              </div>
            )
          })}
        </div>
      </BlurFade>
    </div>
  )
}
