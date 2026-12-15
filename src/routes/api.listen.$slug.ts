import { createFileRoute } from '@tanstack/react-router'
import { getPackBySlug } from '../lib/privateStore'

export const Route = createFileRoute('/api/listen/$slug')({
  server: {
    handlers: {
      GET: async (ctx) => {
        const request = 'request' in ctx ? ctx.request : ctx
        const params = 'params' in ctx ? ctx.params : undefined
        const slug =
          params?.slug ??
          decodeURIComponent(new URL(request.url).pathname.split('/').pop() ?? '')
        const pack = getPackBySlug(slug)
        if (!pack) {
          return new Response(JSON.stringify({ ok: false }), {
            status: 404,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          })
        }

        return new Response(JSON.stringify(pack), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'X-Robots-Tag': 'noindex, nofollow',
          },
        })
      },
    },
  },
})
