import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminCtx } from './useAdmin'
import { SessionExpiredError } from './auth'
import { clearDraft, readDraft, saveDraft } from './draft'
import { openBulletin, toPayload, todayISO } from './editor'
import { publishForecast } from './publish'

async function fetchForecast() {
  const res = await fetch('/api/forecast')
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

function openDraft(draft) {
  const today = todayISO()
  return draft.state.startDate < today ? openBulletin(toPayload(draft.state), today) : draft
}

export default function AdminProvider({ children }) {
  const [draft] = useState(readDraft)
  // Voir openBulletin. null tant que le bulletin n'est pas chargé.
  const [editor, setEditor] = useState(() => (draft ? openDraft(draft) : null))
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  // 'idle' | 'sending' | 'failed' | 'expired'
  const [publishing, setPublishing] = useState('idle')

  useEffect(() => {
    if (draft && attempt === 0) {
      clearDraft()
      return
    }
    let cancelled = false
    fetchForecast()
      .then((data) => { if (!cancelled) setEditor(openBulletin(data, todayISO())) })
      // Surtout pas de bulletin vide : le publier effacerait celui du site.
      .catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true }
  }, [draft, attempt])

  const reload = useCallback(() => {
    setFailed(false)
    setEditor(null)
    setAttempt((n) => n + 1)
  }, [])

  // Page restée ouverte depuis la veille : on repart du bulletin du site.
  const outdatedFrom = editor?.origin === 'published' ? editor.state.startDate : null
  useEffect(() => {
    if (!outdatedFrom) return
    const check = () => {
      if (document.visibilityState === 'visible' && outdatedFrom < todayISO()) reload()
    }
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [outdatedFrom, reload])

  const change = useCallback((update, extra) => {
    setEditor((e) => ({
      ...e,
      ...extra,
      origin: e.origin === 'published' ? 'modified' : e.origin,
      state: { ...e.state, ...update(e.state) },
    }))
    setPublishing((p) => (p === 'failed' ? 'idle' : p))
  }, [])

  const patch = useCallback((p) => change(() => p), [change])

  const patchDay = useCallback(
    (index, p) => change((s) => ({ days: s.days.map((d, i) => (i === index ? { ...d, ...p } : d)) })),
    [change],
  )

  const patchVigilance = useCallback(
    (index, p) =>
      change((s) => ({ vigilances: s.vigilances.map((v, i) => (i === index ? { ...v, ...p } : v)) })),
    [change],
  )

  const setNote = useCallback(
    (advice) => change(() => ({ advice }), { oldNote: false, erasedNote: '' }),
    [change],
  )
  const keepNote = useCallback(() => setEditor((e) => ({ ...e, oldNote: false })), [])
  const eraseNote = useCallback(() => {
    setEditor((e) => ({ ...e, oldNote: false, erasedNote: e.state.advice, state: { ...e.state, advice: '' } }))
  }, [])
  const restoreNote = useCallback(() => {
    setEditor((e) => ({ ...e, oldNote: true, erasedNote: '', state: { ...e.state, advice: e.erasedNote } }))
  }, [])

  const expireSession = useCallback(() => setPublishing('expired'), [])

  const publish = useCallback(async () => {
    const sent = editor.state
    setPublishing('sending')
    try {
      const { lastUpdate } = await publishForecast(toPayload(sent))
      setEditor((e) => ({
        ...e,
        // Modifié pendant l'envoi : ces changements-là restent à publier.
        origin: e.state === sent ? 'published' : 'modified',
        oldNote: false,
        erasedNote: '',
        state: { ...e.state, lastUpdate },
      }))
      setPublishing('idle')
    } catch (err) {
      setPublishing(err instanceof SessionExpiredError ? 'expired' : 'failed')
    }
  }, [editor])

  const keepDraft = useCallback(() => saveDraft(editor), [editor])

  const value = useMemo(
    () => ({
      editor, state: editor?.state ?? null, failed, reload, publishing, publish, keepDraft, expireSession,
      patch, patchDay, patchVigilance, setNote, keepNote, eraseNote, restoreNote,
    }),
    [
      editor, failed, reload, publishing, publish, keepDraft, expireSession,
      patch, patchDay, patchVigilance, setNote, keepNote, eraseNote, restoreNote,
    ],
  )

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>
}
