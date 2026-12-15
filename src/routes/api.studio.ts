import { createFileRoute } from '@tanstack/react-router'
import { slugify, type PrivatePack, type PrivateTrack } from '../data/privatePacks'
import {
  addTracksToPack,
  getPackBySlug,
  loadPacks,
  savePublicFile,
  upsertPack,
} from '../lib/privateStore'
import {
  isStudioRequest,
  passwordMatches,
  studioCookieHeader,
  studioSessionToken,
} from '../lib/studioAuth'

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...(init?.headers ?? {}),
    },
  })
}

function unauthorized() {
  return json({ ok: false }, { status: 401 })
}

async function fileFromForm(form: FormData, name: string) {
  const value = form.get(name)
  if (!(value instanceof File) || value.size === 0) {
    return null
  }

  return value
}

function filesFromForm(form: FormData, name: string) {
  return form
    .getAll(name)
    .filter((value): value is File => value instanceof File && value.size > 0)
}

export const Route = createFileRoute('/api/studio')({
  server: {
    handlers: {
      GET: async (ctx) => {
        const request = 'request' in ctx ? ctx.request : ctx
        if (!isStudioRequest(request)) {
          return unauthorized()
        }

        return json({ ok: true, packs: loadPacks() })
      },
      POST: async (ctx) => {
        const request = 'request' in ctx ? ctx.request : ctx
        const form = await request.formData()
        const action = String(form.get('action') ?? '')

        if (action === 'login') {
          const password = String(form.get('password') ?? '')
          if (!passwordMatches(password)) {
            return json({ ok: false }, { status: 401 })
          }

          const token = studioSessionToken()
          return json(
            { ok: true },
            {
              headers: {
                'Set-Cookie': studioCookieHeader(token),
              },
            },
          )
        }

        if (!isStudioRequest(request)) {
          return unauthorized()
        }

        if (action === 'logout') {
          return json(
            { ok: true },
            {
              headers: {
                'Set-Cookie': studioCookieHeader('', true),
              },
            },
          )
        }

        if (action === 'save-pack') {
          const artist = String(form.get('artist') ?? '').trim()
          const slug = slugify(String(form.get('slug') ?? ''))
          const note = String(form.get('note') ?? '').trim()
          const artistSlug =
            slugify(String(form.get('artistSlug') ?? '')) || slugify(artist)

          if (!artist || !slug || !artistSlug) {
            return json({ ok: false, error: 'Name and link are required' }, { status: 400 })
          }

          const existing = getPackBySlug(slug)
          if (existing && existing.artistSlug !== artistSlug) {
            return json({ ok: false, error: 'That listen link is already in use' }, { status: 400 })
          }

          const current = loadPacks().find(
            (pack) => pack.artistSlug === artistSlug && pack.slug === slug,
          )

          let coverSrc = current?.coverSrc ?? ''
          const cover = await fileFromForm(form, 'cover')
          if (cover) {
            const extension = cover.name.split('.').pop()?.toLowerCase() || 'jpg'
            coverSrc = await savePublicFile(
              `private/artists/${artistSlug}/${slug}/cover.${extension}`,
              await cover.arrayBuffer(),
            )
          }

          if (!coverSrc) {
            // TODO: auto-pick a public artist image (Wikimedia/Commons hotlink) instead of this placeholder.
            coverSrc = '/images/tracks/mrconcept_prodigy_planetasia.png'
          }

          const audioFiles = filesFromForm(form, 'tracks')
          const newTracks: PrivateTrack[] = []
          for (const [index, file] of audioFiles.entries()) {
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-')
            const audioSrc = await savePublicFile(
              `private/artists/${artistSlug}/${slug}/${Date.now()}-${index}-${safeName}`,
              await file.arrayBuffer(),
            )
            newTracks.push({
              id: `${slug}-${Date.now()}-${index}`,
              title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
              audioSrc,
              filename: safeName,
              addedAt: new Date().toISOString(),
            })
          }

          const next: PrivatePack = {
            artist,
            artistSlug,
            slug,
            note: note || undefined,
            coverSrc,
            tracks: [...(current?.tracks ?? []), ...newTracks],
          }

          upsertPack(next)
          return json({ ok: true, packs: loadPacks() })
        }

        if (action === 'add-tracks') {
          const artistSlug = slugify(String(form.get('artistSlug') ?? ''))
          const slug = slugify(String(form.get('slug') ?? ''))
          const audioFiles = filesFromForm(form, 'tracks')
          if (!artistSlug || !slug || audioFiles.length === 0) {
            return json({ ok: false, error: 'Choose MP3s to add' }, { status: 400 })
          }

          const newTracks: PrivateTrack[] = []
          for (const [index, file] of audioFiles.entries()) {
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-')
            const audioSrc = await savePublicFile(
              `private/artists/${artistSlug}/${slug}/${Date.now()}-${index}-${safeName}`,
              await file.arrayBuffer(),
            )
            newTracks.push({
              id: `${slug}-${Date.now()}-${index}`,
              title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
              audioSrc,
              filename: safeName,
              addedAt: new Date().toISOString(),
            })
          }

          addTracksToPack(artistSlug, slug, newTracks)
          return json({ ok: true, packs: loadPacks() })
        }

        return json({ ok: false }, { status: 400 })
      },
    },
  },
})
