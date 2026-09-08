import { createFileRoute } from '@tanstack/react-router'
import { SITE_TITLE, SITE_URL } from '../data/site'

const title = `Mixing - ${SITE_TITLE}`
const description =
  'Mixing by Mr Concept. Studio work for artists who need a mix.'

export const Route = createFileRoute('/mixing')({
  component: Mixing,
  head: () => ({
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: `${SITE_URL}/mixing` },
      { property: 'og:image', content: `${SITE_URL}/images/mrconcept_studio.webp` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/mixing` }],
  }),
})

function Mixing() {
  return null
}
