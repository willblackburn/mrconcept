import { create } from 'zustand'

export const PREFS_STORAGE_KEY = 'mrc-prefs'

export type Theme = 'dark' | 'light'

type PrefsState = {
  autoplay: boolean
  theme: Theme
  toggleAutoplay: () => void
  toggleTheme: () => void
}

type StoredPrefs = {
  autoplay?: boolean
  theme?: Theme
}

function readPrefs(): Pick<PrefsState, 'autoplay' | 'theme'> {
  if (typeof localStorage === 'undefined') {
    return { autoplay: true, theme: 'dark' }
  }

  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY)
    if (!raw) {
      return { autoplay: true, theme: 'dark' }
    }

    const parsed = JSON.parse(raw) as StoredPrefs
    return {
      autoplay: parsed.autoplay !== false,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    }
  } catch {
    return { autoplay: true, theme: 'dark' }
  }
}

function persist(prefs: Pick<PrefsState, 'autoplay' | 'theme'>) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Private mode or blocked storage should not break the UI.
  }
}

export function hydratePrefs() {
  usePrefsStore.setState(readPrefs())
}

export const usePrefsStore = create<PrefsState>((set, get) => ({
  autoplay: true,
  theme: 'dark',

  toggleAutoplay: () => {
    const autoplay = !get().autoplay
    set({ autoplay })
    persist({ autoplay, theme: get().theme })
  },

  toggleTheme: () => {
    const theme = get().theme === 'dark' ? 'light' : 'dark'
    set({ theme })
    persist({ autoplay: get().autoplay, theme })
  },
}))
