import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

const REMEMBER_KEY = 'pf-remember-me'

export function setRememberMe(remember) {
  try {
    localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0')
  } catch {
    /* ignore */
  }
  if (!remember) {
    // clear any previously persisted auth token so the new session is session-only
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i)
        if (k && k.startsWith('sb-')) localStorage.removeItem(k)
      }
    } catch {
      /* ignore */
    }
  }
}

function isRemembered() {
  try {
    const v = localStorage.getItem(REMEMBER_KEY)
    if (v === null) return true
    return v === '1'
  } catch {
    return true
  }
}

const storage = {
  getItem(key) {
    try {
      return isRemembered() ? localStorage.getItem(key) : sessionStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem(key, value) {
    try {
      if (isRemembered()) localStorage.setItem(key, value)
      else sessionStorage.setItem(key, value)
    } catch {
      /* ignore */
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
    try {
      sessionStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  },
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage },
    })
  : null