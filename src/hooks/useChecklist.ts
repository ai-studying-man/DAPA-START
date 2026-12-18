import { useCallback, useEffect, useMemo, useState } from 'react'
import { TASKS, type TaskState } from '../data/onboarding'

export interface TaskProgress {
  s: TaskState
  a: number[]
}

export type ChecklistStore = Record<number, TaskProgress>

const STORAGE_KEY = 'dapaSix1'
const LEGACY_KEY = 'dapaStartDemo1'

function loadInitialStore(): { data: ChecklistStore; storageAvailable: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return { data: JSON.parse(raw) as ChecklistStore, storageAvailable: true }
    }
    const oldRaw = localStorage.getItem(LEGACY_KEY)
    const migrated: ChecklistStore = {}
    if (oldRaw) {
      const old = JSON.parse(oldRaw) as Record<number, TaskProgress>
      ;[0, 4, null, 3, 5, 6].forEach((legacyIdx, idx) => {
        if (legacyIdx !== null && old[legacyIdx]) {
          migrated[idx] = old[legacyIdx]
        }
      })
      if (old[1] || old[2]) {
        const pair: TaskState[] = [old[1]?.s ?? 0, old[2]?.s ?? 0]
        const s: TaskState = pair.every((x) => x >= 2)
          ? (Math.min(...pair) as TaskState)
          : pair.some((x) => x === 1 || x === 2)
            ? 1
            : 0
        migrated[2] = { s, a: [] }
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
    return { data: migrated, storageAvailable: true }
  } catch {
    return { data: {}, storageAvailable: false }
  }
}

export function useChecklist() {
  const [{ data, storageAvailable }, setStateObj] = useState(loadInitialStore)

  const [key, setKey] = useState(STORAGE_KEY)
  const select = (nextKey = STORAGE_KEY, move = false) => {
    if (move) localStorage.setItem(STORAGE_KEY, '{}')
    setKey(nextKey)
    if (nextKey === STORAGE_KEY) setStateObj(loadInitialStore())
    else setStateObj({data: JSON.parse(localStorage.getItem(nextKey) || '{}'), storageAvailable: true})
  }

  const persist = useCallback((next: ChecklistStore) => {
    let ok = true
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      ok = false
    }
    setStateObj({ data: next, storageAvailable: ok })
  }, [key])

  const getState = useCallback(
    (taskId: number): TaskState => data[taskId]?.s ?? 0,
    [data],
  )

  const getSteps = useCallback(
    (taskId: number): number[] => data[taskId]?.a ?? [],
    [data],
  )

  const toggleStep = useCallback(
    (taskId: number, stepIndex: number) => {
      const prev = new Set(data[taskId]?.a ?? [])
      if (prev.has(stepIndex)) prev.delete(stepIndex)
      else prev.add(stepIndex)
      const arr = [...prev].sort((a, b) => a - b)
      const nextState: TaskState = arr.length === 3 ? 2 : arr.length > 0 ? 1 : 0
      persist({ ...data, [taskId]: { s: nextState, a: arr } })
    },
    [data, persist],
  )

  const setTaskState = useCallback(
    (taskId: number, nextState: TaskState) => {
      const nextSteps =
        nextState === 2
          ? [0, 1, 2]
          : nextState === 1
            ? (data[taskId]?.a ?? []).slice(0, 2)
            : []
      persist({ ...data, [taskId]: { s: nextState, a: nextSteps } })
    },
    [data, persist],
  )

  const resetAll = useCallback(() => {
    persist({})
  }, [persist])

  const summary = useMemo(() => {
    const counts: Record<TaskState, number> = { 0: 0, 1: 0, 2: 0, 3: 0 }
    for (const task of TASKS) {
      counts[getState(task.id)] += 1
    }
    const activeTotal = TASKS.length - counts[3]
    const completed = counts[2]
    const percent = activeTotal > 0 ? Math.round((completed * 100) / activeTotal) : 0
    return {
      counts,
      activeTotal,
      completed,
      percent,
      allDone: activeTotal > 0 && completed === activeTotal,
    }
  }, [getState])

  // Sync across tabs if user opens two tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) {
        try { setStateObj({ data: JSON.parse(e.newValue || '{}'), storageAvailable: true }) }
        catch { setStateObj({data: {}, storageAvailable: false}) }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  return {
    select,
    data,
    storageAvailable,
    getState,
    getSteps,
    toggleStep,
    setTaskState,
    resetAll,
    summary,
  }
}
