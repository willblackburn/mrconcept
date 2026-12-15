import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import {
  DownloadIcon,
  PlayControl,
  playControlClassName,
} from '../audio/CoverTile'
import {
  formatTrackAddedAt,
  sortTracksByAddedAt,
  type PrivatePack,
  type TrackDateSort,
} from '../../data/privatePacks'
import type { Track } from '../../data/tracks'
import {
  SplitArtwork,
  splitLineVariants,
} from '../layout/SplitArtwork'
import { useAudioStore } from '../../stores/audioStore'
import { cinematicEase } from '../../styles/motion'

function SortNewestIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path
        d="M6 1.5v9M3.2 7.7 6 10.5 8.8 7.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  )
}

function SortOldestIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path
        d="M6 10.5V1.5M3.2 4.3 6 1.5 8.8 4.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  )
}

function LoopIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5 sm:size-3" aria-hidden="true">
      <path
        d="M8.8 2.4H4.6A2.2 2.2 0 0 0 2.4 4.6M8.8 2.4 7.2 1M8.8 2.4 7.2 3.8M3.2 9.6h4.2A2.2 2.2 0 0 0 9.6 7.4M3.2 9.6 4.8 11M3.2 9.6 4.8 8.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  )
}

const sortOptions: {
  id: TrackDateSort
  label: string
  icon: typeof SortNewestIcon
}[] = [
  { id: 'newest', label: 'Newest first', icon: SortNewestIcon },
  { id: 'oldest', label: 'Oldest first', icon: SortOldestIcon },
]

function packQueue(pack: PrivatePack, sort: TrackDateSort): Track[] {
  return sortTracksByAddedAt(pack.tracks, sort).map((track) => ({
    id: track.id,
    title: track.title,
    artist: pack.artist,
    audioSrc: track.audioSrc,
    thumbnailSrc: pack.coverSrc,
  }))
}

export function ListenPage({ pack }: { pack: PrivatePack }) {
  const currentTrack = useAudioStore((state) => state.currentTrack)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const loop = useAudioStore((state) => state.loop)
  const pause = useAudioStore((state) => state.pause)
  const playTrack = useAudioStore((state) => state.playTrack)
  const toggleLoop = useAudioStore((state) => state.toggleLoop)
  const setLoop = useAudioStore((state) => state.setLoop)
  const [dateSort, setDateSort] = useState<TrackDateSort>('newest')
  const tracks = useMemo(
    () => sortTracksByAddedAt(pack.tracks, dateSort),
    [pack.tracks, dateSort],
  )
  const queue = useMemo(() => packQueue(pack, dateSort), [pack, dateSort])

  useEffect(() => {
    return () => {
      setLoop(false)
    }
  }, [setLoop])

  const selectTrack = (id: string) => {
    const track = queue.find((item) => item.id === id)
    if (!track) {
      return
    }

    if (currentTrack?.id === id && isPlaying) {
      pause()
      return
    }

    playTrack(track, queue)
  }

  return (
    <SplitArtwork imageSrc={pack.coverSrc}>
      <motion.p
        className="text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em]"
        variants={splitLineVariants}
        transition={{ duration: 0.45, ease: cinematicEase }}
      >
        {pack.artist}
      </motion.p>
      <motion.div
        className="mt-3 flex items-center gap-4"
        variants={splitLineVariants}
        transition={{ duration: 0.45, ease: cinematicEase }}
      >
        {pack.note ? (
          <p className="min-w-0 flex-1 text-[0.55rem] tracking-widest text-ink/40 uppercase sm:text-[0.9rem] sm:tracking-[0.14em]">
            {pack.note}
          </p>
        ) : (
          <span className="flex-1" />
        )}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            aria-label="Loop"
            aria-pressed={loop}
            onClick={toggleLoop}
            className={`${playControlClassName} size-7 sm:size-8 ${
              loop ? 'text-ink' : 'text-ink/35'
            }`}
          >
            <LoopIcon />
          </button>
          <div role="group" aria-label="Sort by date added" className="flex">
            {sortOptions.map((option) => {
              const selected = dateSort === option.id
              const Icon = option.icon

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-label={option.label}
                  aria-pressed={selected}
                  onClick={() => setDateSort(option.id)}
                  className={`${playControlClassName} size-7 sm:size-8 ${
                    selected ? 'text-ink' : 'text-ink/35'
                  }`}
                >
                  <Icon />
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>
      <motion.ul
        className="mt-8 flex flex-col gap-4 sm:mt-10 sm:gap-5"
        variants={splitLineVariants}
        transition={{ duration: 0.45, ease: cinematicEase }}
      >
        {tracks.map((track) => {
          const playingThis = currentTrack?.id === track.id && isPlaying
          const addedLabel = formatTrackAddedAt(track.addedAt)

          return (
            <li key={track.id} className="flex min-w-0 items-center gap-3 sm:gap-4">
              <PlayControl
                title={track.title}
                playing={playingThis}
                onPlay={() => selectTrack(track.id)}
              />
              <div className="min-w-0 flex-1">
                <p className="min-w-0 text-[0.7rem] tracking-[0.16em] text-ink uppercase sm:text-[0.95rem] sm:tracking-[0.18em]">
                  {track.title}
                </p>
                {addedLabel ? (
                  <p className="mt-1 text-[0.55rem] tracking-widest text-ink/40 uppercase sm:text-[0.7rem] sm:tracking-[0.16em]">
                    {addedLabel}
                  </p>
                ) : null}
              </div>
              <a
                href={track.audioSrc}
                download={track.filename}
                aria-label={`Download ${track.title}`}
                className={`${playControlClassName} text-ink/50`}
              >
                <DownloadIcon />
              </a>
            </li>
          )
        })}
      </motion.ul>
    </SplitArtwork>
  )
}
