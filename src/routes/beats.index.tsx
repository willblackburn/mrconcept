import { createFileRoute } from '@tanstack/react-router'
import { SITE_TITLE, SITE_URL } from '../data/site'

const title = `Beats - ${SITE_TITLE}`
const description =
  'Beats by Mr Concept for rappers to listen and enquire about.'

export const Route = createFileRoute('/beats/')({
  component: BeatsIndex,
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: `${SITE_URL}/beats` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/beats` }],
  }),
})

function BeatsIndex() {
  return null
}
