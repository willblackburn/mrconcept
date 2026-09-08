import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { navLinks } from '../../data/navLinks'
import { useAudioStore } from '../../stores/audioStore'
import { useNavStore } from '../../stores/navStore'
import { usePrefsStore } from '../../stores/prefsStore'
import { cinematicEase } from '../../styles/motion'

const linkListVariants = {
  open: {
    transition: { staggerChildren: 0.08, delayChildren: 0.42 },
  },
  closed: {
    transition: { staggerChildren: 0.04, staggerDirection: -1 },
  },
}

const linkItemVariants = {
  open: { opacity: 1, y: 0 },
  closed: { opacity: 0, y: 16 },
}

const menuItemClassName =
  'text-[0.95rem] tracking-[0.16em] uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'

const settingButtonClassName =
  'flex size-8 items-center justify-center text-ink outline-none sm:size-12 lg:size-14 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'

function SettingIcon({
  label,
  pressed,
  dimmed = false,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  dimmed?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={`${settingButtonClassName} ${dimmed ? 'text-ink/40' : ''}`}
    >
      <span className="relative block size-4 sm:size-7 lg:size-8">{children}</span>
    </button>
  )
}

function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
      <path
        d="M4 9.5h3.2L12 6v12l-4.8-3.5H4V9.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {muted ? (
        <>
          <path d="M16 9.5 21 14.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M21 9.5 16 14.5" stroke="currentColor" strokeWidth="1.5" />
        </>
      ) : (
        <path
          d="M15.4 9.2a4 4 0 0 1 0 5.6"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      )}
    </svg>
  )
}

function AutoplayIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
      <path
        d="M8 6.5v11l9-5.5-9-5.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {on ? null : (
        <path d="M5 19 19 5" stroke="currentColor" strokeWidth="1.5" />
      )}
    </svg>
  )
}

function ThemeIcon({ theme }: { theme: 'dark' | 'light' }) {
  if (theme === 'light') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
        <circle cx="12" cy="12" r="3.25" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 4.5v1.5M12 18v1.5M4.5 12h1.5M18 12h1.5M6.6 6.6l1.1 1.1M16.3 16.3l1.1 1.1M6.6 17.4l1.1-1.1M16.3 7.7l1.1-1.1"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
      <path
        d="M15.2 4.8A7.5 7.5 0 1 1 8.4 19.1 6.2 6.2 0 0 0 15.2 4.8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function NavMenu() {
  const isOpen = useNavStore((state) => state.isOpen)
  const toggle = useNavStore((state) => state.toggle)
  const close = useNavStore((state) => state.close)
  const muted = useAudioStore((state) => state.muted)
  const toggleMute = useAudioStore((state) => state.toggleMute)
  const autoplay = usePrefsStore((state) => state.autoplay)
  const theme = usePrefsStore((state) => state.theme)
  const toggleAutoplay = usePrefsStore((state) => state.toggleAutoplay)
  const toggleTheme = usePrefsStore((state) => state.toggleTheme)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [close, isOpen])

  return (
    <>
      <motion.button
        type="button"
        aria-expanded={isOpen}
        aria-controls="site-menu"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        onClick={toggle}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.28, ease: cinematicEase }}
        className="fixed top-[max(1.25rem,env(safe-area-inset-top))] right-[max(1.25rem,env(safe-area-inset-right))] z-50 flex h-[1.5em] w-10 items-center justify-end overflow-visible text-[1.25rem] outline-none sm:top-6 sm:right-8 sm:w-12 sm:text-[2.25rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70"
      >
        <span className="relative block size-4.5 overflow-visible text-ink sm:size-6">
          <motion.svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
            animate={{ opacity: isOpen ? 0 : 1 }}
            transition={{ duration: 0.2, ease: cinematicEase }}
          >
            <path d="M2 7h20" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 12h20" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 17h20" stroke="currentColor" strokeWidth="1.5" />
          </motion.svg>
          <motion.svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.2, ease: cinematicEase }}
          >
            <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.5" />
            <path d="M20 4L4 20" stroke="currentColor" strokeWidth="1.5" />
          </motion.svg>
        </span>
      </motion.button>

      <motion.div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!isOpen}
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ duration: 0.55, ease: cinematicEase }}
        className={`fixed inset-0 z-30 bg-page ${
          isOpen ? '' : 'pointer-events-none'
        }`}
      >
        <nav
          className="flex h-full flex-col overflow-y-auto overscroll-contain scrollbar-none px-[max(1.25rem,env(safe-area-inset-left))] pt-[22dvh] pr-[max(1.25rem,env(safe-area-inset-right))] pb-16 sm:px-8"
          aria-label="Primary"
        >
          <motion.ul
            className="flex flex-col gap-2.5 sm:gap-4"
            initial={false}
            animate={isOpen ? 'open' : 'closed'}
            variants={linkListVariants}
          >
            {navLinks.map((link) => (
              <motion.li
                key={link.href}
                variants={linkItemVariants}
                transition={{ duration: 0.45, ease: cinematicEase }}
              >
                {'live' in link && link.live ? (
                  <Link
                    to={link.href}
                    onClick={close}
                    className={`${menuItemClassName} text-ink`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    className="pointer-events-none text-[0.95rem] tracking-[0.16em] text-ink/50 uppercase line-through sm:text-[1.75rem] sm:tracking-[0.2em]"
                  >
                    {link.label}
                  </span>
                )}
              </motion.li>
            ))}
            <motion.li
              variants={linkItemVariants}
              transition={{ duration: 0.45, ease: cinematicEase }}
              className="pt-3 sm:pt-5"
            >
              <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-4">
                <SettingIcon
                  label={muted ? 'Unmute' : 'Mute'}
                  pressed={muted}
                  dimmed={muted}
                  onClick={toggleMute}
                >
                  <MuteIcon muted={muted} />
                </SettingIcon>
                <SettingIcon
                  label={autoplay ? 'Disable autoplay' : 'Enable autoplay'}
                  pressed={autoplay}
                  dimmed={!autoplay}
                  onClick={toggleAutoplay}
                >
                  <AutoplayIcon on={autoplay} />
                </SettingIcon>
                <SettingIcon
                  label={theme === 'light' ? 'Use dark mode' : 'Use light mode'}
                  pressed={theme === 'light'}
                  onClick={toggleTheme}
                >
                  <ThemeIcon theme={theme} />
                </SettingIcon>
              </div>
            </motion.li>
          </motion.ul>
        </nav>
      </motion.div>
    </>
  )
}
