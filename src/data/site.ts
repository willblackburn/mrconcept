export const SITE_URL = 'https://mrconcept.art'
export const SITE_NAME = 'Mr Concept'
export const SITE_TITLE = 'Mr Concept - Music Producer | Mixing Engineer'
export const SITE_DESCRIPTION =
  'Mr Concept is a music producer and mixing engineer. Production, mixing, and instrumentals for artists.'

export function absoluteUrl(path: string) {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
