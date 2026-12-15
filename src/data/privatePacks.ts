export type PrivateTrack = {
  id: string
  title: string
  audioSrc: string
  filename: string
  /** ISO timestamp. Mocked locally until R2 stores upload time. */
  addedAt: string
}

export type TrackDateSort = 'newest' | 'oldest'

export function sortTracksByAddedAt(
  tracks: PrivateTrack[],
  order: TrackDateSort,
) {
  return [...tracks].sort((a, b) => {
    const aTime = Date.parse(a.addedAt) || 0
    const bTime = Date.parse(b.addedAt) || 0
    return order === 'newest' ? bTime - aTime : aTime - bTime
  })
}

export function formatTrackAddedAt(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  })
    .format(date)
    .toUpperCase()
}

export type PrivatePack = {
  artist: string
  artistSlug: string
  slug: string
  note?: string
  /** Prefer a public hotlink for the artist (Wikimedia/Commons). Crop to our square; do not host a copy. Swap in chat if the auto-pick is wrong. */
  coverSrc: string
  tracks: PrivateTrack[]
}

export const seedPrivatePacks: PrivatePack[] = [
  {
    artist: 'Pav4n / Foreign Beggars',
    artistSlug: 'foreign-beggars',
    slug: 'pavan',
    note: 'Private beats',
    coverSrc:
      'https://upload.wikimedia.org/wikipedia/commons/8/85/14-04-19_Foreign_Beggars_Orifice_Vulgatron_05.jpg',
    tracks: [
      {
        id: 'pavan-01',
        title: 'Beat 01',
        audioSrc: '/audio/mrconcept_prodigy_planetasia.mp3',
        filename: 'beat-01.mp3',
        addedAt: '2026-11-20T10:00:00.000Z',
      },
      {
        id: 'pavan-02',
        title: 'Beat 02',
        audioSrc: '/audio/mrconcept_raruggedman.mp3',
        filename: 'beat-02.mp3',
        addedAt: '2026-12-07T16:30:00.000Z',
      },
    ],
  },
]

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function groupPacksByArtist(packs: PrivatePack[]) {
  const groups: { artist: string; artistSlug: string; packs: PrivatePack[] }[] =
    []

  for (const pack of packs) {
    const existing = groups.find((group) => group.artistSlug === pack.artistSlug)
    if (existing) {
      existing.packs.push(pack)
      continue
    }

    groups.push({
      artist: pack.artist,
      artistSlug: pack.artistSlug,
      packs: [pack],
    })
  }

  return groups
}
