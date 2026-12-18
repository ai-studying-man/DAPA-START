import { useState } from 'react'
import { ResponsiveModal } from './ResponsiveModal'
import type { ChecklistStore } from '../hooks/useChecklist'

export type Profile = { name: string; key: string }
const encode = (value: string) => new TextEncoder().encode(value)
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')

// A local record selector, not server authentication. No raw enteredName or PIN is saved.
async function unlock(name: string, pin: string, create: boolean, initial: ChecklistStore) {
  const id = hex(await crypto.subtle.digest('SHA-256', encode(name)))
  const prefix = 'dapa.profile.' + id
  const existing = localStorage.getItem(prefix)
  if (create && existing) throw new Error('이미 사용 중인 이름이에요. 다시 불러오기를 선택해 주세요.')
  const salt = existing || crypto.randomUUID()
  const material = await crypto.subtle.importKey('raw', encode(pin), 'PBKDF2', false, ['deriveBits'])
  const hash = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encode(salt), iterations: 600000, hash: 'SHA-256',
  }, material, 256)
  const key = 'dapa.progress.' + hex(hash)
  if (!create) {
    if (!existing || !localStorage.getItem(key)) throw new Error('이 브라우저에서 일치하는 기록을 찾지 못했어요.')
  } else {
    if (localStorage.getItem(prefix)) throw new Error('이미 등록된 이름이에요.')
    localStorage.setItem(key, JSON.stringify(initial))
    try { localStorage.setItem(prefix, salt) }
    catch (e) { localStorage.removeItem(key); throw e }
  }
  return { name, key }
}

export function ChecklistAccess({ guest, onSelect, onCancel }: {
  guest: ChecklistStore
  onSelect: (profile: Profile | null, move?: boolean) => void
  onCancel: () => void
}) {
  const [create, setCreate] = useState(() => {
    try { return !Object.keys(localStorage).some(k => k.startsWith('dapa.profile.')) }
    catch { return true }
  })
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [move, setMove] = useState(false)
  const [confirmGuest, setConfirmGuest] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  return <ResponsiveModal open onClose={() => { if (!busy) onCancel() }} title="나의 출근 체크리스트">
    <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
      {['처음 시작하기','다시 불러오기'].map((label,i) =>
        <button key={label} disabled={busy} aria-pressed={create === (i===0)}
          className="rounded-xl py-3 text-sm font-bold aria-pressed:bg-white aria-pressed:text-brand-700 aria-pressed:shadow-sm"
          onClick={() => { setConfirmGuest(false); setCreate(i===0); setPin(''); setError(''); setMove(false) }}>{label}</button>)}
    </div>
    <form className="mt-5 space-y-4 text-sm" onSubmit={async e => {
      e.preventDefault()
      if (busy) return
      const enteredName = name.trim().normalize('NFC')
      if (!enteredName || !/^[0-9]{4}$/.test(pin)) return setError('이름과 숫자 4자리를 입력해 주세요.')
      setBusy(true)
      try {
        const profile = await unlock(enteredName, pin, create, create && move ? guest : {})
        onSelect(profile, create && move)
      } catch (err) {
        setError(err instanceof Error && !(err instanceof DOMException) && /[가-힣]/.test(err.message)
          ? err.message : '기록을 열 수 없어요. 브라우저 저장 설정을 확인해 주세요.')
      } finally { setBusy(false) }
    }}>
      {!create && <p className="text-slate-600">이전에 닉네임으로 저장했다면 이름 칸에 그 닉네임을 입력해 주세요.</p>}
      <label className="block font-bold">이름 (필수)
        <input required disabled={busy} autoComplete="off" maxLength={10} value={name} onChange={e=>setName(e.target.value)}
          placeholder="이름을 입력해 주세요 (10자 이내)" className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-base font-normal"/>
      </label>
      <label className="block font-bold">확인 번호 (숫자 4자리 필수)
        <input required disabled={busy} type="password" autoComplete="off" inputMode="numeric" maxLength={4} value={pin}
          onChange={e=>setPin(e.target.value.replace(/[^0-9]/g,''))} placeholder="숫자 4자리"
          className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-base font-normal"/>
      </label>
      {create && Object.keys(guest).length>0 && <label className="block">
        <input type="checkbox" disabled={busy} checked={move} onChange={e=>setMove(e.target.checked)}/> 기존 게스트 기록을 내 이름으로 옮기기
      </label>}
      <p className="rounded-xl bg-brand-50 p-3 leading-relaxed text-brand-900">이 기기의 이 브라우저에만 자동 저장돼요. 사이트 데이터를 지우거나 번호를 잊으면 복구할 수 없어요. 번호는 기록 구분용이니 다른 비밀번호를 쓰지 마세요.</p>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button disabled={busy} className="w-full rounded-xl bg-brand-600 p-3.5 font-bold text-white">{busy?'확인 중…':create?'내 체크리스트 만들기':'기록 불러오기'}</button>
    </form>
    {confirmGuest ? (
      <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-950">
        <p role="alert" className="font-bold">게스트 기록은 저장되지 않을 수 있어요.</p>
        <p className="mt-1 leading-relaxed">같은 브라우저의 다른 게스트와 기록을 공유해요. 브라우저 데이터를 지우거나 시크릿 창을 닫으면 복구할 수 없어요.</p>
        <div className="mt-3 flex gap-2">
          <button className="flex-1 rounded-xl bg-white py-3" onClick={()=>setConfirmGuest(false)}>취소</button>
          <button className="flex-1 rounded-xl bg-amber-900 py-3 font-bold text-white" disabled={busy} onClick={()=>onSelect(null)}>게스트로 계속</button>
        </div>
      </div>
    ) : (
      <button type="button" disabled={busy} onClick={()=>setConfirmGuest(true)} className="mt-3 w-full py-3 text-sm text-slate-600">게스트로 이용하기</button>
    )}
  </ResponsiveModal>
}
