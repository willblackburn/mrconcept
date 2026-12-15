import type { Track } from './tracks'

export const beatGenres = ['Trap', 'Boom Bap', 'Drill', 'R&B'] as const
export const beatMoods = ['Dark', 'Smooth', 'Aggressive', 'Melodic'] as const
export const beatBpms = [80, 90, 140, 160] as const
export const beatKeys = ['Am', 'F#m', 'C', 'Gm'] as const
export const beatTagOptions = [
  'hiphop',
  'drill',
  'boombap',
  'trap',
  'rnb',
  'soul',
  'jazz',
  'dark',
  'lofi',
  'funk',
] as const

export type BeatGenre = (typeof beatGenres)[number]
export type BeatMood = (typeof beatMoods)[number]
export type BeatBpm = (typeof beatBpms)[number]
export type BeatKey = (typeof beatKeys)[number]
export type BeatTag = (typeof beatTagOptions)[number]

export type Beat = Track & {
  slug: string
  tags: BeatTag[]
  description?: string
  genre: BeatGenre
  mood: BeatMood
  bpm: BeatBpm
  key: BeatKey
}

const placeholderAudio = [
  '/audio/mrconcept_prodigy_planetasia.mp3',
  '/audio/mrconcept_raruggedman.mp3',
] as const

const placeholderImages = [
  '/images/tracks/mrconcept_prodigy_planetasia.png',
  '/images/tracks/mrconcept_raruggedman.png',
] as const

export const beats: Beat[] = Array.from({ length: 48 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0')
  const id = `beat-${number}`

  return {
    id,
    slug: id,
    title: `Beat ${number}`,
    artist: 'Mr Concept',
    audioSrc: placeholderAudio[index % placeholderAudio.length],
    thumbnailSrc: placeholderImages[index % placeholderImages.length],
    tags: [
      beatTagOptions[index % beatTagOptions.length],
      beatTagOptions[(index + 3) % beatTagOptions.length],
    ],
    genre: beatGenres[index % beatGenres.length],
    mood: beatMoods[Math.floor(index / 2) % beatMoods.length],
    bpm: beatBpms[Math.floor(index / 3) % beatBpms.length],
    key: beatKeys[Math.floor(index / 4) % beatKeys.length],
  }
})

export function getBeatBySlug(slug: string) {
  return beats.find((beat) => beat.slug === slug)
}

export function getBeatById(id: string) {
  return beats.find((beat) => beat.id === id)
}
