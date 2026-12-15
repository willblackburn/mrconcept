import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import {
  coverToneFilterClassName,
  coverToneOverlayClassName,
} from '../../styles/mediaTone'
import { cinematicEase } from '../../styles/motion'
import { ThumbnailWaveform } from './ThumbnailWaveform'

export const trackGridClassName =
  'grid grid-cols-2 gap-2.5 sm:grid-cols-7 sm:gap-3'

const cornerButtonClassName =
  'flex size-8 items-center justify-center bg-black/45 text-white outline-none sm:size-9 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/80'

export function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path d="M3 1.5v9l8-4.5z" fill="currentColor" />
    </svg>
  )
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path d="M2.5 1.5h2.2v9H2.5zm4.8 0h2.2v9H7.3z" fill="currentColor" />
    </svg>
  )
}

export function MoreIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <circle cx="2.2" cy="6" r="1" fill="currentColor" />
      <circle cx="6" cy="6" r="1" fill="currentColor" />
      <circle cx="9.8" cy="6" r="1" fill="currentColor" />
    </svg>
  )
}

export function DownloadIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path
        d="M6 1.5v7M3.2 6.2 6 9l2.8-2.8M2 10.5h8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  )
}

export function CoverTile({
  id,
  title,
  imageSrc,
  playing,
  current,
  onPlay,
  action,
}: {
  id: string
  title: string
  imageSrc: string
  playing: boolean
  current?: boolean
  onPlay: () => void
  action: ReactNode
}) {
  const playLabel = playing ? `Pause ${title}` : `Play ${title}`

  return (
    <>
      <button
        type="button"
        aria-label={playLabel}
        aria-current={current ? 'true' : undefined}
        aria-pressed={playing}
        onClick={onPlay}
        className="absolute inset-0 z-[1] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/80"
      >
        <img
          src={imageSrc}
          alt=""
          className={`h-full w-full object-cover ${coverToneFilterClassName}`}
        />
        <span
          aria-hidden="true"
          className={`absolute inset-0 ${coverToneOverlayClassName}`}
        />
        <AnimatePresence>
          {playing ? (
            <motion.div
              key={id}
              className="pointer-events-none absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: cinematicEase }}
            >
              <ThumbnailWaveform trackId={id} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </button>
      <div className="absolute right-1.5 bottom-1.5 z-10 flex gap-1 sm:right-2.5 sm:bottom-2.5 sm:gap-1.5">
        <button
          type="button"
          aria-label={playLabel}
          aria-pressed={playing}
          onClick={onPlay}
          className={cornerButtonClassName}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        {action}
      </div>
    </>
  )
}

export function coverTileActionClassName() {
  return cornerButtonClassName
}

export const playControlClassName =
  'flex size-8 shrink-0 items-center justify-center text-ink outline-none sm:size-9 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'

export function PlayControl({
  title,
  playing,
  onPlay,
  className,
}: {
  title: string
  playing: boolean
  onPlay: () => void
  className?: string
}) {
  const playLabel = playing ? `Pause ${title}` : `Play ${title}`

  return (
    <button
      type="button"
      aria-label={playLabel}
      aria-pressed={playing}
      onClick={onPlay}
      className={`${playControlClassName} border border-ink ${className ?? ''}`}
    >
      {playing ? <PauseIcon /> : <PlayIcon />}
    </button>
  )
}
