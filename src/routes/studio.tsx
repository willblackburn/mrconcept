import { createFileRoute } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useEffect, useState, type FormEvent } from 'react'
import {
  CoverTile,
  DownloadIcon,
  coverTileActionClassName,
  trackGridClassName,
} from '../components/audio/CoverTile'
import {
  groupPacksByArtist,
  slugify,
  type PrivatePack,
  type PrivateTrack,
} from '../data/privatePacks'
import { SITE_TITLE, SITE_URL } from '../data/site'
import type { Track } from '../data/tracks'
import { useAudioStore } from '../stores/audioStore'
import { cinematicEase } from '../styles/motion'

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
  },
}

const lineVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

const fieldClassName =
  'pointer-events-auto w-full border-0 border-b border-ink/25 bg-transparent py-2 text-[0.7rem] tracking-[0.16em] text-ink uppercase outline-none sm:text-[0.95rem] sm:tracking-[0.18em] focus-visible:border-ink'
const buttonClassName =
  'pointer-events-auto w-fit text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'
const quietClassName =
  'pointer-events-auto w-fit text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase sm:text-[0.95rem] sm:tracking-[0.18em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'
const artistButtonClassName =
  'pointer-events-auto w-full text-left text-[0.95rem] tracking-[0.16em] uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'

export const Route = createFileRoute('/studio')({
  head: () => ({
    meta: [
      { title: SITE_TITLE },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: StudioPage,
})

function packAsTracks(pack: PrivatePack): Track[] {
  return pack.tracks.map((track) => ({
    id: track.id,
    title: track.title,
    artist: pack.artist,
    audioSrc: track.audioSrc,
    thumbnailSrc: pack.coverSrc,
  }))
}

function StudioTrackTile({
  pack,
  track,
}: {
  pack: PrivatePack
  track: PrivateTrack
}) {
  const currentTrack = useAudioStore((state) => state.currentTrack)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const pause = useAudioStore((state) => state.pause)
  const playTrack = useAudioStore((state) => state.playTrack)
  const playingThis = currentTrack?.id === track.id && isPlaying

  const select = () => {
    if (playingThis) {
      pause()
      return
    }

    const asTrack = packAsTracks(pack).find((item) => item.id === track.id)
    if (asTrack) {
      playTrack(asTrack, packAsTracks(pack))
    }
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-neutral-900">
      <CoverTile
        id={track.id}
        title={track.title}
        imageSrc={pack.coverSrc}
        playing={playingThis}
        onPlay={select}
        action={
          <a
            href={track.audioSrc}
            download={track.filename}
            aria-label={`Download ${track.title}`}
            className={coverTileActionClassName()}
          >
            <DownloadIcon />
          </a>
        }
      />
    </div>
  )
}

function StudioPage() {
  const [unlocked, setUnlocked] = useState(false)
  const [error, setError] = useState('')
  const [packs, setPacks] = useState<PrivatePack[]>([])
  const [busy, setBusy] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [addingArtist, setAddingArtist] = useState(false)

  const loadSession = async () => {
    const response = await fetch('/api/studio', { credentials: 'same-origin' })
    if (!response.ok) {
      setUnlocked(false)
      setPacks([])
      return
    }

    const data = (await response.json()) as { packs: PrivatePack[] }
    setUnlocked(true)
    setPacks(data.packs)
  }

  useEffect(() => {
    void loadSession()
  }, [])

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    form.set('action', 'login')
    const response = await fetch('/api/studio', {
      method: 'POST',
      body: form,
      credentials: 'same-origin',
    })
    setBusy(false)
    if (!response.ok) {
      setError('Not found')
      return
    }

    await loadSession()
  }

  const submitPack = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    form.set('action', 'save-pack')
    const artistSlugHint = String(form.get('slug') ?? '')
    const response = await fetch('/api/studio', {
      method: 'POST',
      body: form,
      credentials: 'same-origin',
    })
    setBusy(false)
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      setError(data.error ?? 'Could not save')
      return
    }

    const data = (await response.json()) as { packs: PrivatePack[] }
    setPacks(data.packs)
    event.currentTarget.reset()
    setAddingArtist(false)
    const created = data.packs.find(
      (pack) => pack.slug === slugify(artistSlugHint),
    )
    setSelectedSlug(created?.artistSlug ?? data.packs.at(-1)?.artistSlug ?? null)
  }

  const addTracks = async (
    event: FormEvent<HTMLFormElement>,
    artistSlug: string,
    slug: string,
  ) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    form.set('action', 'add-tracks')
    form.set('artistSlug', artistSlug)
    form.set('slug', slug)
    const response = await fetch('/api/studio', {
      method: 'POST',
      body: form,
      credentials: 'same-origin',
    })
    setBusy(false)
    if (!response.ok) {
      setError('Could not add tracks')
      return
    }

    const data = (await response.json()) as { packs: PrivatePack[] }
    setPacks(data.packs)
    event.currentTarget.reset()
  }

  const groups = groupPacksByArtist(packs)
  const selected = groups.find((group) => group.artistSlug === selectedSlug)
  const selectedPack = selected?.packs[0]
  const listenHref = selectedPack
    ? typeof window === 'undefined'
      ? `${SITE_URL}/listen/${selectedPack.slug}`
      : `${window.location.origin}/listen/${selectedPack.slug}`
    : ''

  return (
    <main className="fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-page">
      <motion.div
        className="flex min-h-full flex-col px-[max(1.25rem,env(safe-area-inset-left))] pt-24 pr-[max(1.25rem,env(safe-area-inset-right))] pb-24 sm:px-8 sm:pt-28"
        initial="hidden"
        animate="visible"
        variants={listVariants}
      >
        {!unlocked ? (
          <form onSubmit={submitLogin} className="flex max-w-xl flex-col gap-6">
            <motion.input
              type="password"
              name="password"
              autoComplete="current-password"
              aria-label="Password"
              className={fieldClassName}
              variants={lineVariants}
              transition={{ duration: 0.45, ease: cinematicEase }}
            />
            <motion.button
              type="submit"
              disabled={busy}
              className={buttonClassName}
              variants={lineVariants}
              transition={{ duration: 0.45, ease: cinematicEase }}
            >
              Enter
            </motion.button>
            {error ? (
              <p className="text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase">
                {error}
              </p>
            ) : null}
          </form>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-10 lg:grid-cols-[minmax(14rem,20rem)_1fr] lg:gap-16">
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => setAddingArtist((open) => !open)}
                className={`${quietClassName} mb-8`}
              >
                {addingArtist ? 'Cancel' : 'New artist'}
              </button>
              {addingArtist ? (
                <form onSubmit={submitPack} className="mb-10 flex flex-col gap-4">
                  <input
                    name="artist"
                    required
                    placeholder="Artist"
                    className={fieldClassName}
                  />
                  <input
                    name="slug"
                    required
                    placeholder="Link  e.g. pavan"
                    className={fieldClassName}
                  />
                  <input name="note" placeholder="Note" className={fieldClassName} />
                  <input
                    type="file"
                    name="cover"
                    accept="image/*"
                    aria-label="Cover"
                    className={`${fieldClassName} border-none py-1 file:mr-3 file:border-0 file:bg-transparent file:text-[0.65rem] file:tracking-[0.16em] file:text-ink file:uppercase`}
                  />
                  <input
                    type="file"
                    name="tracks"
                    accept="audio/mpeg,audio/mp3,.mp3"
                    multiple
                    aria-label="MP3s"
                    className={`${fieldClassName} border-none py-1 file:mr-3 file:border-0 file:bg-transparent file:text-[0.65rem] file:tracking-[0.16em] file:text-ink file:uppercase`}
                  />
                  <button type="submit" disabled={busy} className={quietClassName}>
                    Save
                  </button>
                </form>
              ) : null}
              <nav aria-label="Artists" className="flex flex-col items-start gap-4">
                {groups.map((group) => {
                  const active = selectedSlug === group.artistSlug

                  return (
                    <button
                      key={group.artistSlug}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedSlug(active ? null : group.artistSlug)
                      }
                      className={`${artistButtonClassName} ${
                        active || !selectedSlug ? 'text-ink' : 'text-ink/35'
                      }`}
                    >
                      {group.artist}
                    </button>
                  )
                })}
              </nav>
              {error ? (
                <p className="mt-6 text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase">
                  {error}
                </p>
              ) : null}
            </div>

            <div className="min-w-0">
              {selected && selectedPack ? (
                <>
                  <a
                    href={listenHref}
                    className={`${quietClassName} mb-5 block sm:mb-6`}
                  >
                    /listen/{selectedPack.slug}
                  </a>
                  <div className={trackGridClassName}>
                    {selected.packs.flatMap((pack) =>
                      pack.tracks.map((track) => (
                        <StudioTrackTile
                          key={track.id}
                          pack={pack}
                          track={track}
                        />
                      )),
                    )}
                  </div>
                  <form
                    className="mt-8 flex flex-col gap-3"
                    onSubmit={(event) =>
                      void addTracks(
                        event,
                        selectedPack.artistSlug,
                        selectedPack.slug,
                      )
                    }
                  >
                    <input
                      type="file"
                      name="tracks"
                      accept="audio/mpeg,audio/mp3,.mp3"
                      multiple
                      aria-label="Add MP3s"
                      className={`${fieldClassName} border-none py-1 file:mr-3 file:border-0 file:bg-transparent file:text-[0.65rem] file:tracking-[0.16em] file:text-ink file:uppercase`}
                    />
                    <button type="submit" disabled={busy} className={quietClassName}>
                      Add MP3s
                    </button>
                  </form>
                </>
              ) : null}
            </div>
          </div>
        )}
      </motion.div>
    </main>
  )
}
