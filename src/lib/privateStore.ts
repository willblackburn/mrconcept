import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  seedPrivatePacks,
  type PrivatePack,
  type PrivateTrack,
} from '../data/privatePacks'

const packsFile = path.join(process.cwd(), 'data', 'private', 'packs.json')
const publicRoot = path.join(process.cwd(), 'public')

let cache: PrivatePack[] | null = null

function isTrack(value: unknown): value is PrivateTrack {
  if (!value || typeof value !== 'object') {
    return false
  }

  const track = value as PrivateTrack
  return (
    typeof track.id === 'string' &&
    typeof track.title === 'string' &&
    typeof track.audioSrc === 'string' &&
    typeof track.filename === 'string'
  )
}

function normalizeTrack(track: PrivateTrack, index: number): PrivateTrack {
  return {
    ...track,
    addedAt: track.addedAt || new Date(Date.UTC(2026, 10, 20 + index)).toISOString(),
  }
}

function isPack(value: unknown): value is PrivatePack {
  if (!value || typeof value !== 'object') {
    return false
  }

  const pack = value as PrivatePack
  return (
    typeof pack.artist === 'string' &&
    typeof pack.artistSlug === 'string' &&
    typeof pack.slug === 'string' &&
    typeof pack.coverSrc === 'string' &&
    Array.isArray(pack.tracks) &&
    pack.tracks.every(isTrack)
  )
}

export function loadPacks(): PrivatePack[] {
  if (cache) {
    return cache
  }

  try {
    const parsed = JSON.parse(readFileSync(packsFile, 'utf8')) as unknown
    if (Array.isArray(parsed) && parsed.every(isPack)) {
      cache = parsed.map((pack) => ({
        ...pack,
        tracks: pack.tracks.map(normalizeTrack),
      }))
      return cache
    }
  } catch {
    // First run or unreadable file — fall through to seed.
  }

  cache = seedPrivatePacks
  savePacks(cache)
  return cache
}

export function savePacks(packs: PrivatePack[]) {
  cache = packs
  try {
    mkdirSync(path.dirname(packsFile), { recursive: true })
    writeFileSync(packsFile, `${JSON.stringify(packs, null, 2)}\n`)
  } catch {
    // Vercel’s filesystem is read-only; keep packs in memory for this instance.
  }
}

export function getPackBySlug(slug: string) {
  return loadPacks().find((pack) => pack.slug === slug)
}

export function upsertPack(next: PrivatePack) {
  const packs = loadPacks()
  const index = packs.findIndex(
    (pack) => pack.artistSlug === next.artistSlug && pack.slug === next.slug,
  )

  if (index === -1) {
    savePacks([...packs, next])
    return
  }

  const copy = [...packs]
  copy[index] = next
  savePacks(copy)
}

export function addTracksToPack(
  artistSlug: string,
  slug: string,
  tracks: PrivateTrack[],
) {
  const pack = loadPacks().find(
    (item) => item.artistSlug === artistSlug && item.slug === slug,
  )
  if (!pack) {
    throw new Error('Pack not found')
  }

  upsertPack({
    ...pack,
    tracks: [...pack.tracks, ...tracks],
  })
}

export async function savePublicFile(
  relativePath: string,
  data: ArrayBuffer | Uint8Array,
) {
  const safePath = relativePath.replaceAll('\\', '/').replace(/^\/+/, '')
  if (safePath.includes('..')) {
    throw new Error('Invalid path')
  }

  const absolute = path.join(publicRoot, safePath)
  mkdirSync(path.dirname(absolute), { recursive: true })
  writeFileSync(absolute, Buffer.from(data))
  return `/${safePath}`
}
