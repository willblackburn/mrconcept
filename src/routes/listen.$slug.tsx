import { createFileRoute, notFound } from '@tanstack/react-router'
import { ListenPage } from '../components/listen/ListenPage'
import type { PrivatePack } from '../data/privatePacks'
import { SITE_TITLE } from '../data/site'

const privateHead = {
  meta: [
    { title: SITE_TITLE },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
}

export const Route = createFileRoute('/listen/$slug')({
  loader: async ({ params }) => {
    if (typeof window === 'undefined') {
      const { getPackBySlug } = await import('../lib/privateStore')
      const pack = getPackBySlug(params.slug)
      if (!pack) {
        throw notFound()
      }

      return pack
    }

    const response = await fetch(`/api/listen/${params.slug}`)
    if (!response.ok) {
      throw notFound()
    }

    return (await response.json()) as PrivatePack
  },
  head: () => privateHead,
  notFoundComponent: ListenNotFound,
  component: ListenRoute,
})

function ListenRoute() {
  const pack = Route.useLoaderData()
  return <ListenPage pack={pack} />
}

function ListenNotFound() {
  return (
    <main className="pointer-events-none fixed inset-0 z-30 bg-page">
      <div className="flex h-full flex-col px-[max(1.25rem,env(safe-area-inset-left))] pt-[28dvh] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8">
        <p className="text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em]">
          Not found
        </p>
      </div>
    </main>
  )
}
