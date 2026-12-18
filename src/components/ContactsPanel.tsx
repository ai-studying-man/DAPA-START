import { ExternalLink, Phone, Info } from 'lucide-react'
import {
  CONTACT_TEAMS,
  DAPA_URLS,
  TASK_CONTACT_GROUPS,
  TASKS,
} from '../data/onboarding'

interface ContactsPanelProps {
  taskId?: number
}

export function ContactsPanel({ taskId }: ContactsPanelProps) {
  const groupIndices =
    taskId === undefined
      ? [0, 1, 2, 3, 4]
      : (TASK_CONTACT_GROUPS[taskId] ?? [])

  const note =
    taskId === undefined
      ? ''
      : taskId === 4
        ? '담당 업무에 맞는 번호를 선택하세요.'
        : groupIndices.length > 0
          ? '관련 부서 번호예요. 이 신청의 전담 번호는 소속 부서 서무에게 확인하세요.'
          : `전담 직통번호 미확인 · 소속 부서 서무에게 ${
              TASKS[taskId]?.deptIndex === 1 ? '전산 지원 창구' : '업무 담당자'
            }를 문의하세요.`

  return (
    <div className="space-y-4 text-[13.5px] leading-relaxed text-slate-600">
      {note && <p className="text-slate-600">{note}</p>}

      {/* VoIP 990 Dialing Hint */}
      <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
        <div className="flex items-center gap-2 text-[13.5px] font-bold text-brand-900">
          <Info className="h-4 w-4 shrink-0 text-brand-600" />
          청 전화기에서 일반전화 걸기
        </div>
        <p className="mt-1.5 text-[13px] text-slate-700">
          VoIP 전화기는 일반전화 발신이 제한될 수 있어요. 외선이 허용된 단말에서{' '}
          <span className="rounded bg-white px-1.5 py-0.5 font-bold text-brand-700 shadow-2xs">
            990
          </span>
          을 먼저 누른 뒤 일반전화 번호를 입력하세요.
        </p>
        <p className="mt-1.5 text-[12px] text-slate-500">
          예시: 990 → 02-XXXX-XXXX · 내선은 990 없이 눌러요. 휴대폰의 전화 버튼은 일반번호로 바로 연결됩니다.
        </p>
      </div>

      {/* Team Phone Lists */}
      {groupIndices.map((idx) => {
        const team = CONTACT_TEAMS[idx]
        if (!team) return null
        return (
          <div
            key={team.deptCode}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-slate-900">{team.name}</h3>
              <a
                href={`${DAPA_URLS.empSearch}&userDeptCode=${team.deptCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600 hover:underline"
              >
                직원안내
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="divide-y divide-slate-200/70">
              {team.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-0"
                >
                  <span className="font-medium text-slate-700">{row.label}</span>
                  {row.isExtension ? (
                    <span className="rounded-lg bg-slate-200/70 px-2.5 py-1 text-[12.5px] font-bold text-slate-800 tabular-nums">
                      {row.number}
                    </span>
                  ) : (
                    <a
                      href={`tel:022079${row.number}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold text-brand-700 shadow-2xs ring-1 ring-brand-100 transition-colors hover:bg-brand-50 tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      02-2079-{row.number}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {/* Main Representative Number */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3">
        <div>
          <div className="font-bold text-slate-900">방위사업청 대표전화</div>
          <div className="text-[12px] text-slate-500">연결 후 3번 · 평일 09~18시</div>
        </div>
        <a
          href="tel:15771118"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-[13px] font-bold text-white transition-colors hover:bg-brand-700 tabular-nums"
        >
          <Phone className="h-3.5 w-3.5" />
          1577-1118
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px] text-slate-400">
        <span>2026.12.17 공개 자료 기준</span>
        <div className="flex items-center gap-3">
          <a
            href={DAPA_URLS.empSearch}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-600 hover:underline"
          >
            직원 검색 ↗
          </a>
          <a
            href={DAPA_URLS.orgChart}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand-600 hover:underline"
          >
            조직도 ↗
          </a>
        </div>
      </div>
    </div>
  )
}
