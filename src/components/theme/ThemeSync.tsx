import { useEffect, useLayoutEffect } from 'react'
import { hydratePrefs, usePrefsStore } from '../../stores/prefsStore'

const THEME_COLORS = {
  dark: '#0a0a0a',
  light: '#ece6dc',
} as const

export function ThemeSync() {
  const theme = usePrefsStore((state) => state.theme)

  useLayoutEffect(() => {
    hydratePrefs()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  return null
}
