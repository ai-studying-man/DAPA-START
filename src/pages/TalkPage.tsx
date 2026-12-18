import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  AlertCircle, Eye, ThumbsUp,
  ChevronDown,
  MessageCircleHeart,
  PenLine,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { TALK_API_BASE, TALK_CATEGORIES } from '../data/onboarding'
import { BlurFade } from '../components/MotionPrimitives'
import { ResponsiveModal } from '../components/ResponsiveModal'
import { cn } from '../lib/cn'

interface TalkPost {
  id: number
  views: number
  likes: number
  number: number
  position: number
  liked?: boolean
  category?: string
  title: string
  body: string
  stamp: string | number
}

const TITLE_LIMIT = 10
const BODY_LIMIT = 20

export function TalkPage({
  onToast,
}: {
  onToast?: (text: string, tone?: 'success' | 'info') => void
}) {
  const prefersReduced = useReducedMotion()
  const [sort,setSort] = useState('latest')
  const [pending,setPending] = useState<Set<number>>(new Set())
  const [posts, setPosts] = useState<TalkPost[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('talkPageSize'))
      return saved >= 10 && saved <= 100 ? saved : 20
    } catch {
      return 20
    }
  })
  const [categoryFilter, setCategoryFilter] = useState<string>('전체')
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Modal state (create or delete)
  const [modalMode, setModalMode] = useState<'closed' | 'create' | 'delete'>('closed')
  const [deleteTarget, setDeleteTarget] = useState<TalkPost | null>(null)
  const [category, setCategory] = useState('')
  const [nickname, setNickname] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [pin, setPin] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const reqIdRef = useRef(0)

  const apiRequest = async <T,>(path: string, payload?: unknown): Promise<T> => {
    const res = await fetch(`${TALK_API_BASE}${path}`, {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(15000),
      ...(payload
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        : {}),
    })
    const json = (await res.json()) as T & { error?: string }
    if (!res.ok) {
      throw new Error(json.error || '잠시 후 다시 시도해 주세요.')
    }
    return json
  }

  const loadPosts = useCallback(
    async (targetPage = 1, sizeOverride?: number) => {
      const reqId = ++reqIdRef.current
      const size = sizeOverride ?? pageSize
      setLoading(true)
      setErrorMsg(null)
      try {
        const result = await apiRequest<{ items: TalkPost[]; total: number }>(
          `/tips?page=${targetPage}&size=${size}&sort=${sort}&category=${encodeURIComponent(categoryFilter==='전체'?'':categoryFilter)}`,
        )
        if (reqId !== reqIdRef.current) return
        const lastPage = Math.max(1, Math.ceil(result.total / size))
        if (targetPage > lastPage) {
          return loadPosts(lastPage, size)
        }
        setPosts(result.items)
        setTotal(result.total)
        setPage(targetPage)
      } catch {
        if (reqId !== reqIdRef.current) return
        setErrorMsg('게시글을 불러오지 못했어요. 네트워크 연결을 확인한 뒤 다시 시도해 주세요.')
      } finally {
        if (reqId === reqIdRef.current) setLoading(false)
      }
    },
    [pageSize, sort, categoryFilter],
  )

  useEffect(() => {
    setExpandedId(null)
    void loadPosts(1)
  }, [loadPosts])

  const lastPage = Math.max(1, Math.ceil(total / pageSize))

  const visiblePosts = posts
  async function reactToPost(id: number, liked?: boolean) {
    if (pending.has(id)) return
    setPending(prev=>new Set(prev).add(id))
    try {
      const key = 'dapa.talk.viewer.' + id
      const viewer = localStorage.getItem(key) || crypto.randomUUID()
      localStorage.setItem(key,viewer)
      const stats = await apiRequest<{likes:number;views:number;liked:number}>('/feedback',{id,viewer,liked})
      setPosts(list=>list.map(p=>p.id===id ? {...p,...stats,liked:Boolean(stats.liked)} : p))
    } catch {
      onToast?.('반응을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.', 'info')
    } finally {
      setPending(prev=>{const next=new Set(prev);next.delete(id);return next})
    }
  }

  const openCreateModal = () => {
    setDeleteTarget(null)
    setCategory('')
    setSubject('')
    setMessage('')
    setNickname('')
    setPin('')
    setFormError('')
    setModalMode('create')
  }

  const openDeleteModal = (post: TalkPost) => {
    setDeleteTarget(post)
    setNickname('')
    setPin('')
    setFormError('')
    setModalMode('delete')
  }

  const closeModal = () => {
    setModalMode('closed')
    setNickname('')
    setPin('')
    setFormError('')
  }

  const titleLen = Array.from(subject).length
  const bodyLen = Array.from(message).length
  const titleOver = titleLen > TITLE_LIMIT
  const bodyOver = bodyLen > BODY_LIMIT

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError('')

    if (modalMode === 'create') {
      if (!nickname.trim()) {
        setFormError('닉네임을 입력해 주세요.')
        return
      }
      if (!category) {
        setFormError('카테고리를 선택해 주세요.')
        return
      }
      if (!subject.trim() || titleOver) {
        setFormError(`제목은 1~${TITLE_LIMIT}자 이내로 입력해 주세요.`)
        return
      }
      if (!message.trim() || bodyOver) {
        setFormError(`본문은 1~${BODY_LIMIT}자 이내로 입력해 주세요.`)
        return
      }
    }

    if (!/^[0-9]{4}$/.test(pin)) {
      setFormError('삭제 비밀번호는 숫자 4자리로 입력해 주세요.')
      return
    }

    setSubmitting(true)
    try {
      if (modalMode === 'delete' && deleteTarget) {
        await apiRequest('/remove', { id: deleteTarget.id, pin })
        closeModal()
        onToast?.('게시글이 삭제되었어요', 'info')
        await loadPosts(page)
      } else {
        await apiRequest('/tips', {
          category,
          title: subject.trim(),
          body: message.trim(),
          pin,
        })
        closeModal()
        onToast?.(`${nickname.trim()}님, 익명으로 등록했어요`)
        await loadPosts(1)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      setFormError(
        /[가-힣]/.test(msg)
          ? msg
          : '처리 여부를 확인하지 못했어요. 새로고침 후 확인해 주세요.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const pageNumbers = useMemo(() => {
    const first = Math.max(1, Math.min(page - 2, lastPage - 4))
    const list: number[] = []
    for (let i = first; i <= Math.min(lastPage, first + 4); i += 1) {
      list.push(i)
    }
    return list
  }, [page, lastPage])

  return (
    <div className="mx-auto max-w-[760px] space-y-5">
      {/* Unified Emerald/Mint Hero Banner */}
      <BlurFade delay={0.02}>
        <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#065F46] via-[#0B8A6E] to-[#10B981] p-6 text-white shadow-[0_14px_34px_-12px_rgba(6,95,70,0.35)] sm:p-7">
          <div
            className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-emerald-200/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-[440px]">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11.5px] font-bold text-emerald-50">
                <MessageCircleHeart className="h-3.5 w-3.5" />
                익명 노하우 게시판
              </div>
              <h1 className="mt-3 text-[25px] font-extrabold tracking-tight sm:text-[28px]">
                DAPA톡톡
              </h1>
              <p className="mt-1.5 text-[14px] leading-relaxed text-emerald-50/90">
                먼저 출근한 직원들이 남긴 복지·업무·청사 생활 꿀팁을 확인하고 나만의 노하우도 남겨 보세요.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadPosts(page)}
                aria-label="새로고침"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white transition-colors hover:bg-white/25 active:scale-95"
              >
                <RefreshCw className={cn('h-4.5 w-4.5', loading && 'animate-spin')} />
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[14px] font-extrabold text-mint-700 shadow-xs transition-transform hover:bg-emerald-50 active:scale-95"
              >
                <PenLine className="h-4 w-4" />
                <span>꿀팁 등록</span>
              </button>
            </div>
          </div>
        </section>
      </BlurFade>

      {/* Error State (clean, actionable, hides irrelevant controls) */}
      {errorMsg ? (
        <div className="rounded-[22px] border border-slate-200/80 bg-white px-6 py-10 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3.5 text-[16px] font-bold text-slate-900">
            게시글을 불러올 수 없어요
          </h2>
          <p className="mt-1.5 text-[13.5px] text-slate-500">{errorMsg}</p>
          <button
            type="button"
            onClick={() => void loadPosts(page)}
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-mint-600 px-5 py-2.5 text-[13.5px] font-bold text-white transition-colors hover:bg-mint-700 active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            다시 시도
          </button>
        </div>
      ) : (
        <>
          {/* Category Filter Pills & Page Size */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['전체', ...TALK_CATEGORIES].map((cat) => {
                const active = categoryFilter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      'relative rounded-full px-3 py-1.5 text-[12.5px] font-bold transition-colors',
                      active
                        ? 'text-white'
                        : 'border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="talk-category-pill"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-0 rounded-full bg-mint-600 shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12.5px] text-slate-500 tabular-nums">
                {loading
                  ? '불러오는 중...'
                  : `전체 ${total}개 · ${page}/${lastPage}쪽`}
              </span>
              <select aria-label="정렬 기준" value={sort} onChange={e=>setSort(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-mint-700">
                <option value="latest">최신순</option><option value="likes">추천순</option><option value="views">조회순</option>
              </select>
              <select
                aria-label="페이지당 게시글 수"
                value={pageSize}
                onChange={(e) => {
                  const nextSize = Number(e.target.value)
                  setPageSize(nextSize)
                  try {
                    localStorage.setItem('talkPageSize', String(nextSize))
                  } catch {
                    // ignore storage errors
                  }

                }}
                className="h-9 rounded-xl border border-slate-200/90 bg-white px-2.5 text-[12.5px] font-semibold text-slate-700"
              >
                {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}개씩 보기
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Posts Accordion Card List */}
          {loading ? (
            <div className="space-y-2.5">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-[74px] animate-pulse rounded-[18px] border border-slate-200/70 bg-white p-4"
                >
                  <div className="h-3.5 w-24 rounded bg-slate-200/80" />
                  <div className="mt-2.5 h-4 w-2/3 rounded bg-slate-200/70" />
                </div>
              ))}
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="rounded-[22px] border border-slate-200/80 bg-white px-6 py-10 text-center shadow-[var(--shadow-card)]">
              <p className="text-[14.5px] font-semibold text-slate-700">
                {categoryFilter === '전체'
                  ? '아직 등록된 글이 없어요. 첫 출근에 도움이 된 꿀팁을 남겨 보세요!'
                  : `‘${categoryFilter}’ 카테고리에 표시할 글이 없어요.`}
              </p>
              {categoryFilter !== '전체' && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter('전체')}
                  className="mt-3 rounded-xl bg-mint-50 px-4 py-2 text-[13px] font-bold text-mint-700 hover:bg-mint-100"
                >
                  전체 카테고리 보기
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-[22px] border border-slate-200/80 bg-white shadow-[var(--shadow-card)] divide-y divide-slate-100">
              {visiblePosts.map((post) => {
                const isOpen = expandedId === post.id
                const formattedDate = new Date(post.stamp).toLocaleDateString(
                  'ko-KR',
                  { timeZone: 'Asia/Seoul' },
                )
                return (
                  <div key={post.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setExpandedId(isOpen ? null : post.id)
                        if (!isOpen) void reactToPost(post.id)
                      }}
                      className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50/80 sm:px-5"
                    >
                      <span className="w-10 shrink-0 text-[12.5px] font-semibold text-slate-400 tabular-nums">
                        #{post.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-mint-50 px-2 py-0.5 text-[11.5px] font-bold text-mint-700">
                            {post.category || '기타'}
                          </span>
                          <span className="text-[12px] text-slate-400">
                            익명 · {formattedDate}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[15px] font-bold text-slate-900">
                          {post.title}
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Eye size={14}/> 조회 {post.views} <ThumbsUp className="ml-2" size={13}/> {post.likes}
                          {post.likes>0 && post.position<=3 && <strong className="ml-1 text-orange-600">BEST</strong>}
                          {Date.now()-Number(post.stamp)<86400000 && <strong className="ml-1 text-mint-700">NEW</strong>}
                        </div>
                      </div>
                      <ChevronDown
                        className={cn(
                          'h-4.5 w-4.5 shrink-0 text-slate-400 transition-transform duration-200',
                          isOpen && 'rotate-180 text-mint-600',
                        )}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: prefersReduced ? 0 : 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 sm:px-5">
                            <div className="rounded-2xl bg-mint-50/75 p-4 text-[14px] leading-relaxed text-slate-800 break-words">
                              {post.body}
                            </div>
                            <div className="mt-2.5 flex justify-between">
                              <button type="button" disabled={pending.has(post.id)} aria-pressed={!!post.liked}
                                onClick={()=>void reactToPost(post.id,!post.liked)}
                                className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold text-slate-600 aria-pressed:bg-mint-600 aria-pressed:text-white">
                                <motion.span animate={post.liked&&!prefersReduced?{scale:[1,1.3,1]}:{scale:1}}><ThumbsUp size={16}/></motion.span>
                                도움됐어요 {post.likes}
                              </button>
                              <button
                                type="button"
                                onClick={() => openDeleteModal(post)}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                삭제
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}

          {/* Pagination */}
          {lastPage > 1 && (
            <nav
              aria-label="게시판 페이지"
              className="flex items-center justify-center gap-1.5 pt-2"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => void loadPosts(page - 1)}
                className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-xl border border-slate-200/80 bg-white px-2.5 text-[13.5px] font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                ‹
              </button>
              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-current={num === page ? 'page' : undefined}
                  onClick={() => void loadPosts(num)}
                  className={cn(
                    'inline-flex h-10 min-w-[40px] items-center justify-center rounded-xl px-2.5 text-[13.5px] font-bold tabular-nums transition-colors',
                    num === page
                      ? 'bg-mint-600 text-white shadow-xs'
                      : 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= lastPage}
                onClick={() => void loadPosts(page + 1)}
                className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-xl border border-slate-200/80 bg-white px-2.5 text-[13.5px] font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                ›
              </button>
            </nav>
          )}
        </>
      )}

      {/* Create / Delete Modal (Unified ResponsiveModal) */}
      <ResponsiveModal
        open={modalMode !== 'closed'}
        onClose={closeModal}
        badge="DAPA톡톡"
        title={modalMode === 'delete' ? '글 삭제' : '꿀팁 남기기'}
        subtitle={
          modalMode === 'delete' && deleteTarget
            ? `「${deleteTarget.title}」 글을 삭제하면 복구할 수 없어요.`
            : '신규 직원에게 도움이 되는 짧은 노하우를 공유해 주세요.'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalMode === 'create' && (
            <>
              <div className="rounded-2xl bg-mint-50 p-4 text-[13px] leading-relaxed text-mint-700">
                <strong className="block text-sm">걱정 마세요. 작성자는 ‘익명’으로 표시돼요.</strong>
                체크리스트 이름과 닉네임은 게시되지 않아요. 닉네임은 내 화면의 등록 안내에만 쓰고 서버에 보내지 않아요.
              </div>
              <div>
                <label htmlFor="talk-nickname" className="block text-[13px] font-bold text-slate-700">닉네임 (필수)</label>
                <input id="talk-nickname" required autoComplete="off" maxLength={10}
                  value={nickname} onChange={e=>setNickname(e.target.value)}
                  placeholder="실명 대신 별명으로 10자 이내"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-base focus:border-mint-600 focus:bg-white"/>
              </div>
              <div>
                <label
                  htmlFor="talk-category"
                  className="block text-[13px] font-bold text-slate-700"
                >
                  카테고리
                </label>
                <select
                  id="talk-category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[14px] text-slate-900 focus:border-mint-600 focus:bg-white"
                >
                  <option value="">선택해 주세요</option>
                  {TALK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="talk-subject"
                    className="text-[13px] font-bold text-slate-700"
                  >
                    제목
                  </label>
                  <span
                    className={cn(
                      'text-[12px] font-semibold tabular-nums',
                      titleOver ? 'text-red-600' : 'text-slate-400',
                    )}
                  >
                    {titleLen} / {TITLE_LIMIT}자
                  </span>
                </div>
                <input
                  id="talk-subject"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="예: 공무원증 신청"
                  className={cn(
                    'mt-1.5 h-11 w-full rounded-xl border bg-slate-50 px-3.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white',
                    titleOver
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-200 focus:border-mint-600',
                  )}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="talk-message"
                    className="text-[13px] font-bold text-slate-700"
                  >
                    본문
                  </label>
                  <span
                    className={cn(
                      'text-[12px] font-semibold tabular-nums',
                      bodyOver ? 'text-red-600' : 'text-slate-400',
                    )}
                  >
                    {bodyLen} / {BODY_LIMIT}자
                  </span>
                </div>
                <textarea
                  id="talk-message"
                  required
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="예: 첫날 사진 규격부터 확인!"
                  className={cn(
                    'mt-1.5 w-full resize-none rounded-xl border bg-slate-50 px-3.5 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white',
                    bodyOver
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-200 focus:border-mint-600',
                  )}
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="talk-pin"
              className="block text-[13px] font-bold text-slate-700"
            >
              삭제 비밀번호 (숫자 4자리 필수)
            </label>
            <input
              id="talk-pin"
              required
              type="password"
              autoComplete="off"
              inputMode="numeric"
              maxLength={4}
              pattern="[0-9]{4}"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
              placeholder="숫자 4자리"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[14px] tracking-widest text-slate-900 placeholder:tracking-normal placeholder:text-slate-400 focus:border-mint-600 focus:bg-white"
            />
          </div>

          <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-slate-500">
            {modalMode === 'delete'
              ? '등록 시 설정한 숫자 4자리를 입력하면 즉시 삭제됩니다.'
              : '글은 누구나 볼 수 있어요. 이름·소속·내부 업무 정보는 적지 마세요. 삭제 번호는 체크리스트와 다르게 설정해 주세요. 분실 시 복구할 수 없어요.'}
          </p>

          {formError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold text-red-700"
            >
              {formError}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={closeModal}
              className="min-h-[46px] flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-bold text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={cn(
                'min-h-[46px] flex-[1.6] rounded-2xl px-4 py-2.5 text-[14px] font-bold text-white transition-colors disabled:opacity-60',
                modalMode === 'delete'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-mint-600 hover:bg-mint-700',
              )}
            >
              {submitting
                ? '처리 중...'
                : modalMode === 'delete'
                  ? '삭제하기'
                  : '등록하기'}
            </button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  )
}
