import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import confetti from 'canvas-confetti'
import {
  Building2,
  Car,
  ChevronDown,
  ChevronRight,
  IdCard,
  KeyRound,
  LogIn,
  Monitor,
  PartyPopper,
  Phone,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  DAPA_URLS,
  DEPARTMENTS,
  STATE_LABELS,
  TASKS,
  type OnboardingTask,
  type TaskState,
} from '../data/onboarding'
import {
  AnimatedCheck,
  BlurFade,
  CircularProgress,
} from '../components/MotionPrimitives'
import { ResponsiveModal } from '../components/ResponsiveModal'
import { ContactsPanel } from '../components/ContactsPanel'
import { cn } from '../lib/cn'

interface ChecklistPageProps {
  displayName: string
  saved: boolean
  switchProfile: () => void
  getState: (taskId: number) => TaskState
  getSteps: (taskId: number) => number[]
  toggleStep: (taskId: number, stepIndex: number) => void
  setTaskState: (taskId: number, state: TaskState) => void
  resetAll: () => void
  summary: {
    counts: Record<TaskState, number>
    activeTotal: number
    completed: number
    percent: number
    allDone: boolean
  }
  directoryOpen: boolean
  onCloseDirectory: () => void
  helpOpen: boolean
  onCloseHelp: () => void
  onToast?: (text: string, tone?: 'success' | 'info') => void
}

function TaskIcon({ iconKey }: { iconKey: OnboardingTask['iconKey'] }) {
  switch (iconKey) {
    case 'portal':
      return <LogIn className="h-5 w-5" />
    case 'idcard':
      return <IdCard className="h-5 w-5" />
    case 'cert':
      return <KeyRound className="h-5 w-5" />
    case 'parking':
      return <Car className="h-5 w-5" />
    case 'entry':
      return <Building2 className="h-5 w-5" />
    case 'pc':
      return <Monitor className="h-5 w-5" />
  }
}

const STATUS_BADGE_CLASS: Record<TaskState, string> = {
  0: 'bg-slate-100 text-slate-600 ring-slate-200/80',
  1: 'bg-amber-50 text-amber-800 ring-amber-200/80',
  2: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  3: 'bg-slate-100 text-slate-400 ring-slate-200/60',
}

export function ChecklistPage({
  getState,
  getSteps,
  toggleStep,
  setTaskState,
  resetAll,
  summary,
  directoryOpen,
  onCloseDirectory,
  helpOpen,
  onCloseHelp,
  displayName, saved, switchProfile,
  onToast,
}: ChecklistPageProps) {
  const prefersReduced = useReducedMotion()
  const [filter, setFilter] = useState<0 | 1 | 2 | 3>(0) // 0: 전체, 1: 진행 중, 2: 완료, 3: 제외
  const [dept, setDept] = useState(0)
  const [grouped, setGrouped] = useState(false)
  const [query, setQuery] = useState('')
  const [welfareOpen, setWelfareOpen] = useState(false)
  const [activeTaskId, setActiveTaskId] = useState<number | null>(null)
  const [modalContactsOpen, setModalContactsOpen] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  // Fire subtle confetti when transitioning from <100% to 100%
  const prevAllDone = useRef(summary.allDone)
  useEffect(() => {
    if (summary.allDone && !prevAllDone.current && !prefersReduced) {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#1B5FD6', '#3B82F6', '#10B981', '#F59E0B'],
      })
    }
    prevAllDone.current = summary.allDone
  }, [summary.allDone, prefersReduced])

  // Reset modal contacts accordion only when opening a *different* task
  const openTaskModal = (id: number) => {
    setModalContactsOpen(false)
    setActiveTaskId(id)
  }

  const normalizedQuery = query.toLowerCase().replaceAll(' ', '')

  const visibleTasks = useMemo(() => {
    const filtered = TASKS.filter((task) => {
      if (filter !== 0 && getState(task.id) !== filter) return false
      if (dept !== 0 && task.deptIndex !== dept) return false
      if (!normalizedQuery) return true
      const haystack = `${task.title}${task.keywords}${DEPARTMENTS[task.deptIndex]}`
        .toLowerCase()
        .replaceAll(' ', '')
      return haystack.includes(normalizedQuery)
    })
    if (grouped) {
      return [...filtered].sort((a, b) => a.deptIndex - b.deptIndex)
    }
    return filtered
  }, [filter, dept, normalizedQuery, grouped, getState])

  const sectionHeading = normalizedQuery
    ? '검색 결과'
    : filter === 1
      ? '진행 중인 업무'
      : filter === 2
        ? '완료한 업무'
        : filter === 3
          ? '제외한 업무'
          : dept !== 0
            ? DEPARTMENTS[dept]
            : '전체 행정 업무'

  const activeTask = activeTaskId !== null ? TASKS[activeTaskId] : null

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_1fr]">
      {/* Left Sticky Column: Progress Summary + Department Sidebar */}
      <aside className="space-y-4 lg:sticky lg:top-[88px]">
        {/* Blue KRDS Progress Card */}
        <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#143D99] via-[#1B5FD6] to-[#2F7BF6] p-5 text-white shadow-[var(--shadow-hero)]">
          <div
            className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-sky-300/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-blue-100/90">
                웰컴 행정 키트
              </div>
              <h1 className="mt-1 text-[21px] font-extrabold leading-tight tracking-tight">
                <span className="block truncate text-base text-blue-100">{displayName}</span>
                <span className="text-[clamp(16px,5vw,21px)]">출근 체크리스트</span>
              </h1>
              <p className="mt-2.5 text-[13px] font-medium text-blue-100 tabular-nums">
                {summary.activeTotal > 0
                  ? `${summary.completed} / ${summary.activeTotal}건 준비 완료`
                  : '대상 업무 없음'}
              </p>
            </div>
            <CircularProgress percent={summary.percent} />
          </div>

          <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span role="status">{saved ? '이 브라우저에 자동 저장' : '저장 실패 · 종료 시 사라져요'}</span>
            <button onClick={switchProfile} className="rounded-xl bg-white/20 px-3 py-2.5 font-bold">전환 · 다시 불러오기</button>
          </div>
          {/* Linear progress bar */}
          <div className="relative z-10 mt-4 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full rounded-full bg-white"
              initial={false}
              animate={{ width: `${summary.percent}%` }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 120, damping: 20 }
              }
            />
          </div>

          {/* Single-line Status Filter Pills (no 2-line wrapping!) */}
          <div
            className="relative z-10 mt-4 grid grid-cols-4 gap-1.5"
            role="tablist"
            aria-label="진행 상태 필터"
          >
            {(
              [
                { id: 0, label: '전체', count: null },
                { id: 1, label: '진행 중', count: summary.counts[1] },
                { id: 2, label: '완료', count: summary.counts[2] },
                { id: 3, label: '제외', count: summary.counts[3] },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id)
                    setDept(0)
                    setQuery('')
                  }}
                  className={cn(
                    'relative flex min-h-[38px] items-center justify-center gap-1 whitespace-nowrap rounded-xl px-1.5 py-2 text-[12px] font-bold transition-colors active:scale-95',
                    active
                      ? 'text-brand-700'
                      : 'bg-white/15 text-white/95 hover:bg-white/25',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="checklist-status-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-xl bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={cn(
                        'relative z-10 tabular-nums text-[11px]',
                        active ? 'text-brand-600/80' : 'text-blue-100/85',
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Desktop Department Filter Box */}
        <section className="hidden rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-[var(--shadow-card)] lg:block">
          <h2 className="px-2 pb-2 text-[13px] font-bold text-slate-500">
            문의 부서별 보기
          </h2>
          <div className="space-y-1">
            {DEPARTMENTS.map((name, idx) => {
              const count =
                idx === 0
                  ? TASKS.length
                  : TASKS.filter((t) => t.deptIndex === idx).length
              const active = dept === idx
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setDept(idx)
                    setFilter(0)
                    setQuery('')
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-semibold transition-colors',
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-50',
                  )}
                >
                  <span className="truncate">{name}</span>
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-[11.5px] font-bold tabular-nums',
                      active
                        ? 'bg-brand-100/80 text-brand-700'
                        : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      </aside>

      {/* Right Workspace Column */}
      <section className="min-w-0 space-y-4">
        {/* 100% Completion Celebration Banner */}
        <AnimatePresence>
          {summary.allDone && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-3.5 rounded-[20px] border border-emerald-200 bg-emerald-50/90 px-5 py-4 text-emerald-950"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <PartyPopper className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[14.5px] font-extrabold">
                  첫 출근 행정 준비를 모두 마쳤어요!
                </div>
                <p className="text-[12.5px] text-emerald-800/90">
                  DAPA톡톡에서 선배들의 청사 생활 꿀팁도 함께 살펴보세요.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Bar */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="checklist-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              if (e.target.value) {
                setFilter(0)
                setDept(0)
              }
            }}
            placeholder="포털, 인증서, 주차, 공무원증 등 검색"
            aria-label="행정 업무 검색"
            className="h-[52px] w-full rounded-2xl border border-slate-200/80 bg-white pr-11 pl-11 text-[14.5px] text-slate-900 shadow-[var(--shadow-card)] placeholder:text-slate-400 focus:border-brand-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="검색어 지우기"
              className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Mobile Department Select */}
        <div className="lg:hidden">
          <select
            aria-label="문의 부서 선택"
            value={dept}
            onChange={(e) => {
              setDept(Number(e.target.value))
              setFilter(0)
              setQuery('')
            }}
            className="h-11 w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-[13.5px] font-semibold text-slate-700 shadow-2xs"
          >
            {DEPARTMENTS.map((name, idx) => (
              <option key={name} value={idx}>
                부서: {name}
              </option>
            ))}
          </select>
        </div>

        {/* Heading + Clear Segmented Sort Control */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[19px] font-extrabold tracking-tight text-slate-900">
              {sectionHeading}
            </h2>
            <span className="text-[14px] font-bold text-brand-600 tabular-nums">
              {visibleTasks.length}
            </span>
          </div>

          <div
            className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/90 p-0.5 text-[12.5px] font-bold"
            role="group"
            aria-label="정렬 기준"
          >
            {[
              { id: false, label: '추천순' },
              { id: true, label: '부서별' },
            ].map((opt) => {
              const active = grouped === opt.id
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setGrouped(opt.id)}
                  aria-pressed={active}
                  className={cn(
                    'relative rounded-[9px] px-3 py-1.5 transition-colors',
                    active
                      ? 'text-brand-700'
                      : 'text-slate-500 hover:text-slate-800',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="checklist-sort-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 32 }
                      }
                      className="absolute inset-0 rounded-[9px] bg-white shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Subtle Notice */}
        <p className="text-[12.5px] text-slate-500">
          시범판 · 예상 문의처와 절차는 소속 부서 서무에게 최종 확인해 주세요.
        </p>

        {/* Accessible Animated Welfare Accordion */}
        <div className="overflow-hidden rounded-[18px] border border-brand-100 bg-white shadow-2xs">
          <button
            type="button"
            aria-expanded={welfareOpen}
            onClick={() => setWelfareOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-brand-50/40"
          >
            <span className="flex items-center gap-2 text-[13.5px] font-bold text-brand-700">
              <Sparkles className="h-4 w-4 shrink-0" />
              나에게 맞는 복지 혜택은 어디에 물어볼까요?
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-brand-600 transition-transform duration-200',
                welfareOpen && 'rotate-180',
              )}
            />
          </button>
          <AnimatePresence initial={false}>
            {welfareOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.22 }}
                className="overflow-hidden"
              >
                <div className="space-y-3 border-t border-slate-100 px-4 pt-3 pb-4 text-[13.5px] text-slate-600">
                  <p>
                    운영지원과 행정복지팀에 공무원·군인별 맞춤형 복지 대상과 신청 방법을 문의해 보세요.
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <span className="font-semibold text-slate-800">
                      맞춤형 복지 담당
                    </span>
                    <a
                      href="tel:0220796616"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[13px] font-bold text-brand-700 shadow-2xs ring-1 ring-brand-100 hover:bg-brand-50 tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      02-2079-6616
                    </a>
                  </div>
                  <p className="text-[12px] text-slate-400">
                    전입 전 이용하던 혜택이 이어지는지도 함께 확인하세요.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Task List */}
        {visibleTasks.length === 0 ? (
          <div className="rounded-[22px] border border-slate-200/80 bg-white px-6 py-10 text-center shadow-[var(--shadow-card)]">
            <p className="text-[14.5px] font-semibold text-slate-700">
              표시할 행정 업무가 없어요.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter(0)
                setDept(0)
                setQuery('')
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-4 py-2 text-[13.5px] font-bold text-brand-700 transition-colors hover:bg-brand-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              전체 보기
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleTasks.map((task, idx) => {
              const showGroupHeader =
                grouped &&
                (idx === 0 || visibleTasks[idx - 1].deptIndex !== task.deptIndex)
              const st = getState(task.id)
              const doneSteps = getSteps(task.id).length

              return (
                <motion.div
                  key={task.id}
                  layout={prefersReduced ? false : 'position'}
                  transition={{
                    layout: { type: 'spring', stiffness: 420, damping: 34 },
                  }}
                >
                  {showGroupHeader && (
                    <h3 className="mt-4 mb-2 px-1 text-[13px] font-bold text-slate-500 first:mt-1">
                      {DEPARTMENTS[task.deptIndex]}
                    </h3>
                  )}
                  <BlurFade delay={Math.min(idx * 0.04, 0.24)} yOffset={8}>
                    <button
                      type="button"
                      onClick={() => openTaskModal(task.id)}
                      className={cn(
                        'group flex w-full items-center gap-3.5 rounded-[20px] border border-slate-200/80 bg-white p-4 text-left shadow-[var(--shadow-card)] transition-all duration-150 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[var(--shadow-card-hover)] active:scale-[0.99] sm:gap-4 sm:p-4.5',
                        st === 3 && 'opacity-70',
                      )}
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-150 group-hover:scale-105"
                        style={{
                          backgroundColor: task.accentBg,
                          color: task.accentFg,
                        }}
                      >
                        <TaskIcon iconKey={task.iconKey} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'truncate text-[15.5px] font-bold tracking-tight text-slate-900 sm:text-[16px]',
                              st === 2 && 'text-slate-600 line-through decoration-slate-300',
                            )}
                          >
                            {task.title}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-slate-500">
                          <span>
                            {DEPARTMENTS[task.deptIndex]}
                            {task.verifiedDept ? ' · 업무 확인' : ' · 예상'}
                          </span>
                          {st !== 3 && (
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 tabular-nums">
                              {doneSteps}/3 단계
                            </span>
                          )}
                        </div>
                      </div>

                      <span
                        className={cn(
                          'shrink-0 rounded-lg px-2.5 py-1 text-[12px] font-bold ring-1 ring-inset whitespace-nowrap',
                          STATUS_BADGE_CLASS[st],
                        )}
                      >
                        {STATE_LABELS[st]}
                      </span>

                      <ChevronRight className="hidden h-4.5 w-4.5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500 sm:block" />
                    </button>
                  </BlurFade>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>

      {/* Task Detail Modal (Contacts accordion state preserved during step checks!) */}
      <ResponsiveModal
        open={activeTask !== null}
        onClose={() => setActiveTaskId(null)}
        title={activeTask?.title ?? ''}
        subtitle={
          activeTask
            ? `${activeTask.verifiedDept ? '공개 업무 확인' : '예상 문의처'} · ${DEPARTMENTS[activeTask.deptIndex]}`
            : undefined
        }
      >
        {activeTask && (
          <div className="space-y-5">
            {/* Controlled Collapsible Contacts */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70">
              <button
                type="button"
                aria-expanded={modalContactsOpen}
                onClick={() => setModalContactsOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-[13.5px] font-bold text-brand-700 hover:bg-brand-50/50"
              >
                <span className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  담당 연락처 · 청 전화 사용법
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    modalContactsOpen && 'rotate-180',
                  )}
                />
              </button>
              <AnimatePresence initial={false}>
                {modalContactsOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-slate-200/70 bg-white p-4">
                      <ContactsPanel taskId={activeTask.id} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3-Step Interactive Checklist */}
            <div>
              <h3 className="text-[14.5px] font-extrabold text-slate-900">
                이 순서로 확인해 보세요
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                예시 절차예요. 실제 신청은 소속 부서 공식 창구에서 진행해 주세요.
              </p>

              <div className="mt-3 space-y-2">
                {activeTask.steps.map((stepText, stepIdx) => {
                  const checked = getSteps(activeTask.id).includes(stepIdx)
                  return (
                    <button
                      key={stepIdx}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => {
                        const prevSteps = getSteps(activeTask.id)
                        const willComplete = !checked && prevSteps.length === 2
                        toggleStep(activeTask.id, stepIdx)
                        if (willComplete) {
                          onToast?.(`${activeTask.title} 완료!`)
                        }
                      }}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left text-[13.5px] leading-relaxed transition-all active:scale-[0.99]',
                        checked
                          ? 'border-brand-200 bg-brand-50/70 text-slate-900'
                          : 'border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70',
                      )}
                    >
                      <motion.span
                        animate={
                          checked && !prefersReduced
                            ? { scale: [0.82, 1.12, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        className={cn(
                          'mt-0.5 flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold transition-colors',
                          checked
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 text-slate-600',
                        )}
                      >
                        {checked ? <AnimatedCheck checked={checked} /> : stepIdx + 1}
                      </motion.span>
                      <span className={cn(checked && 'font-medium text-slate-800')}>
                        {stepText}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Segmented Status Selector */}
            <div>
              <h3 className="text-[14px] font-extrabold text-slate-900">
                내 진행 상태
              </h3>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([0, 1, 2, 3] as TaskState[]).map((st) => {
                  const active = getState(activeTask.id) === st
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        const prev = getState(activeTask.id)
                        setTaskState(activeTask.id, st)
                        if (st === 2 && prev !== 2) {
                          onToast?.(`${activeTask.title} 완료!`)
                        }
                      }}
                      aria-pressed={active}
                      className={cn(
                        'min-h-[42px] rounded-xl px-3 py-2 text-[13px] font-bold transition-all active:scale-95',
                        active
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70',
                      )}
                    >
                      {STATE_LABELS[st]}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Distinct Secondary Dismiss Button (no competing primary blue) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setActiveTaskId(null)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[14px] font-bold text-slate-700 transition-colors hover:bg-slate-100 active:scale-[0.99]"
              >
                목록으로 돌아가기
              </button>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* Department Directory Modal */}
      <ResponsiveModal
        open={directoryOpen}
        onClose={onCloseDirectory}
        title="부서별 연락처"
        subtitle="방위사업청 주요 온보딩 관련 문의처 안내"
      >
        <ContactsPanel />
      </ResponsiveModal>

      {/* Help & Reset Modal */}
      <ResponsiveModal
        open={helpOpen}
        onClose={() => {
          setConfirmReset(false)
          onCloseHelp()
        }}
        title="첫날, 이렇게 시작하세요"
        subtitle="DAPA START 이용 안내 및 유의사항"
      >
        <div className="space-y-4 text-[13.5px] leading-relaxed text-slate-600">
          <p>
            항목을 열고 마친 단계를 눌러 주세요. 신청서를 제출하고 승인을 기다리는 동안에는{' '}
            <strong className="text-slate-900">진행 중</strong>으로 두고, 사용 가능 여부까지 확인하면{' '}
            <strong className="text-slate-900">완료</strong>로 표시해요. 해당 없는 항목은{' '}
            <strong className="text-slate-900">해당 없음</strong>으로 제외하면 준비율 계산에서 빠집니다.
          </p>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
            <h3 className="text-[14px] font-bold text-slate-900">
              안내 기준 · 2026.12.17
            </h3>
            <p className="mt-1.5 text-[13px] text-slate-600">
              개인용 시범판으로 로그인이나 실제 접수 기능은 없습니다. 공개 조직도를 기준으로 문의 부서를 추정했으며, 예상 접수처와 절차는 내부 확인이 필요합니다. MPKI와 GPKI는 업무에 따라 필요한 인증서만 신청하세요.
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-[13px] font-semibold">
              <a
                href={DAPA_URLS.orgChart}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline"
              >
                공식 조직도 ↗
              </a>
              <a
                href={DAPA_URLS.financeTeam}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline"
              >
                재무팀 직원안내 ↗
              </a>
            </div>
          </div>

          <p className="text-[12.5px] text-slate-500">
            체크 기록은 이 기기의 브라우저에만 저장되며 다른 기기와 동기화되지 않습니다. 공용 PC에서는 사용 후 전환 버튼을 눌러 주세요. 아래 초기화는 현재 선택한 기록에만 적용됩니다.
          </p>

          {/* Subtle Destructive Action with In-App 2-Step Confirmation */}
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-2.5 text-[13.5px] font-bold text-red-700 transition-colors hover:bg-red-100/80"
            >
              <Trash2 className="h-4 w-4" />
              현재 체크리스트 기록 초기화
            </button>
          ) : (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
              <div className="flex items-center gap-2 text-[13.5px] font-bold text-red-800">
                <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                체크한 기록을 모두 지울까요?
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-[13px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetAll()
                    setFilter(0)
                    setDept(0)
                    setQuery('')
                    setConfirmReset(false)
                    onCloseHelp()
                    onToast?.('현재 체크리스트 기록을 초기화했어요', 'info')
                  }}
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-[13px] font-bold text-white hover:bg-red-700"
                >
                  초기화 확인
                </button>
              </div>
            </div>
          )}
        </div>
      </ResponsiveModal>
    </div>
  )
}
