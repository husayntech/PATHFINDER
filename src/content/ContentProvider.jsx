import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured, setRememberMe, supabase } from '../lib/supabase'
import {
  clearDrafts,
  fetchContentRows,
  fetchEditingEnabled,
  fetchRole,
  publishItems,
  saveEditingEnabled,
  uploadImage,
  writeDrafts,
} from '../lib/contentApi'
import { DEFAULTS } from './defaults'

const ContentContext = createContext(null)

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent must be used inside ContentProvider')
  return context
}

const EDITING_KEY = 'pf-visual-editing'

export function ContentProvider({ children }) {
  const [rows, setRows] = useState({})
  const [edits, setEdits] = useState({})
  const [session, setSession] = useState(null)
  const [role, setRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(false)
  const [editingEnabled, setEditingEnabledState] = useState(false)
  const [editing, setEditing] = useState(() => sessionStorage.getItem(EDITING_KEY) === '1')
  const [showDrafts, setShowDrafts] = useState(true)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const noticeTimer = useRef(null)

  const canEdit = role === 'admin' || role === 'editor'
  const isAdmin = role === 'admin'
  const editingActive = canEdit && editing
  const dirtyKeys = Object.keys(edits)
  const hasDrafts = Object.keys(rows).some((key) => rows[key]?.draft)

  const flash = useCallback((message, tone = 'ok') => {
    setNotice({ message, tone })
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(null), 4000)
  }, [])

  const refreshContent = useCallback(async () => {
    if (!isSupabaseConfigured) return
    try {
      const data = await fetchContentRows()
      setRows(Object.fromEntries(data.map((row) => [row.key, row])))
    } catch (error) {
      console.error('[content] load failed', error)
      flash('Could not load website content.', 'error')
    }
  }, [flash])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    refreshContent()
  }, [refreshContent])

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user) {
      setRole(null)
      setRoleLoading(false)
      return
    }
    let active = true
    setRoleLoading(true)
    fetchRole(session.user.id)
      .then(async (nextRole) => {
        if (!active) return
        setRole(nextRole)
        if (nextRole === 'admin' || nextRole === 'editor') {
          const enabled = await fetchEditingEnabled()
          if (!active) return
          setEditingEnabledState(enabled)
          if (enabled && sessionStorage.getItem(EDITING_KEY) !== '0') setEditing(true)
        }
      })
      .catch((error) => console.error('[content] role lookup failed', error))
      .finally(() => {
        if (active) setRoleLoading(false)
      })
    return () => {
      active = false
    }
  }, [session])

  useEffect(() => {
    document.body.classList.toggle('edit-mode', editingActive)
    return () => document.body.classList.remove('edit-mode')
  }, [editingActive])

  // Warn before closing or reloading the tab with edits that were never saved.
  useEffect(() => {
    if (!dirtyKeys.length) return undefined
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirtyKeys.length])

  const getValue = useCallback(
    (key) => {
      const base = DEFAULTS[key]?.default ?? {}
      const row = rows[key]
      let value = { ...base, ...(row?.published ?? {}) }
      if (canEdit && (editing || showDrafts) && row?.draft) value = { ...value, ...row.draft }
      if (edits[key]) value = { ...value, ...edits[key] }
      return value
    },
    [rows, edits, canEdit, editing, showDrafts]
  )

  const setField = useCallback((key, patch) => {
    setEdits((previous) => {
      const base = DEFAULTS[key]?.default ?? {}
      const row = rows[key]
      const current = { ...base, ...(row?.published ?? {}), ...(row?.draft ?? {}), ...(previous[key] ?? {}) }
      return { ...previous, [key]: { ...current, ...patch } }
    })
  }, [rows])

  const buildItems = useCallback(
    () =>
      Object.keys(edits).map((key) => ({
        key,
        section: DEFAULTS[key]?.section ?? 'General',
        kind: DEFAULTS[key]?.kind ?? 'text',
        label: DEFAULTS[key]?.label ?? key,
        value: getValue(key),
      })),
    [edits, getValue]
  )

  const saveDraft = useCallback(async () => {
    if (!session?.user) return
    const items = buildItems()
    if (!items.length) return
    setBusy(true)
    try {
      await writeDrafts(items, session.user.id)
      setEdits({})
      setSelected(null)
      await refreshContent()
      flash('Draft saved. Visitors still see the published version.')
    } catch (error) {
      console.error(error)
      flash(error.message || 'Could not save the draft.', 'error')
    } finally {
      setBusy(false)
    }
  }, [session, buildItems, refreshContent, flash])

  const publish = useCallback(async () => {
    if (!session?.user) return
    const unsaved = buildItems()
    // Drafts that were saved earlier but not edited again still need publishing.
    const savedDrafts = Object.keys(rows)
      .filter((key) => rows[key]?.draft && !edits[key])
      .map((key) => ({
        key,
        section: DEFAULTS[key]?.section ?? 'General',
        kind: DEFAULTS[key]?.kind ?? 'text',
        label: DEFAULTS[key]?.label ?? key,
        value: rows[key].draft,
      }))
    const items = [...unsaved, ...savedDrafts]
    if (!items.length) return
    if (!window.confirm(`Publish ${items.length} change(s) to the live website?`)) {
      return
    }
    setBusy(true)
    try {
      await publishItems(items, session.user)
      setEdits({})
      setSelected(null)
      await refreshContent()
      flash('Published. The live website is updated.')
    } catch (error) {
      console.error(error)
      flash(error.message || 'Could not publish changes.', 'error')
    } finally {
      setBusy(false)
    }
  }, [session, rows, edits, buildItems, refreshContent, flash])

  const discardDrafts = useCallback(async () => {
    if (!session?.user) return
    if (!window.confirm('Discard every unpublished draft change on the website?')) return
    setBusy(true)
    try {
      const keys = Object.keys(rows).filter((key) => rows[key]?.draft)
      await clearDrafts(keys)
      setEdits({})
      setSelected(null)
      await refreshContent()
      flash('Unpublished drafts discarded.')
    } catch (error) {
      console.error(error)
      flash(error.message || 'Could not discard drafts.', 'error')
    } finally {
      setBusy(false)
    }
  }, [session, rows, refreshContent, flash])

  const exitEditing = useCallback(() => {
    if (Object.keys(edits).length && !window.confirm('You have unsaved changes. Exit without saving them?')) {
      return
    }
    setEditing(false)
    setSelected(null)
    sessionStorage.setItem(EDITING_KEY, '0')
  }, [edits])

  const startEditing = useCallback(() => {
    setEditing(true)
    setShowDrafts(true)
    sessionStorage.setItem(EDITING_KEY, '1')
  }, [])

  const setEditingEnabled = useCallback(
    async (enabled) => {
      if (!session?.user) return
      setBusy(true)
      try {
        await saveEditingEnabled(enabled, session.user.id)
        setEditingEnabledState(enabled)
        if (!enabled) exitEditing()
        flash(enabled ? 'Visual editing enabled.' : 'Visual editing disabled.')
      } catch (error) {
        console.error(error)
        flash(error.message || 'Could not update the editing setting.', 'error')
      } finally {
        setBusy(false)
      }
    },
    [session, exitEditing, flash]
  )

  const signIn = useCallback(async (email, password, rememberMe = true) => {
    if (!supabase) throw new Error('Supabase is not configured yet.')
    setRememberMe(rememberMe)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    exitEditing()
  }, [exitEditing])

  const value = useMemo(
    () => ({
      hasBackend: isSupabaseConfigured,
      session,
      role,
      roleLoading,
      canEdit,
      isAdmin,
      editing,
      editingActive,
      editingEnabled,
      showDrafts,
      setShowDrafts,
      selected,
      select: setSelected,
      dirtyCount: dirtyKeys.length,
      dirtyKeys,
      hasDrafts,
      busy,
      notice,
      getValue,
      setField,
      saveDraft,
      publish,
      discardDrafts,
      exitEditing,
      startEditing,
      setEditingEnabled,
      signIn,
      signOut,
      refreshContent,
      upload: uploadImage,
      flash,
    }),
    [
      session,
      role,
      roleLoading,
      canEdit,
      isAdmin,
      editing,
      editingActive,
      editingEnabled,
      showDrafts,
      selected,
      dirtyKeys,
      hasDrafts,
      busy,
      notice,
      getValue,
      setField,
      saveDraft,
      publish,
      discardDrafts,
      exitEditing,
      startEditing,
      setEditingEnabled,
      signIn,
      signOut,
      refreshContent,
      flash,
    ]
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}
