import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { BeatDetail } from '../components/beats/BeatDetail'
import { getBeatBySlug } from '../data/beats'
import { SITE_NAME, SITE_TITLE, SITE_URL, absoluteUrl } from '../data/site'

export const Route = createFileRoute('/beats/$slug')({
  loader: ({ params }) => {
    const beat = getBeatBySlug(params.slug)
    if (!beat) {
      throw notFound()
    }

    return beat
  },
  head: ({ loaderData }) => {
    const beat = loaderData
    if (!beat) {
      return {}
    }

    const title = `${beat.title} - Beats - ${SITE_TITLE}`
    const description =
      beat.description ??
      `${beat.title} — a hiphop beat by ${SITE_NAME}. Listen and enquire about usage.`
    const url = `${SITE_URL}/beats/${beat.slug}`
    const image = absoluteUrl(beat.thumbnailSrc)

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:type', content: 'music.song' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        { property: 'og:image', content: image },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: image },
      ],
      links: [{ rel: 'canonical', href: url }],
    }
  },
  notFoundComponent: BeatNotFound,
  component: BeatPage,
})

function BeatPage() {
  const beat = Route.useLoaderData()
  return <BeatDetail beat={beat} />
}

function BeatNotFound() {
  return (
    <main className="pointer-events-none fixed inset-0 z-30 bg-page">
      <div className="flex h-full flex-col px-[max(1.25rem,env(safe-area-inset-left))] pt-[28dvh] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8">
        <p className="text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em]">
          Beat not found
        </p>
        <Link
          to="/beats"
          className="pointer-events-auto mt-6 w-fit text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase sm:text-[0.95rem] sm:tracking-[0.18em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70"
        >
          Beats
        </Link>
      </div>
    </main>
  )
}
