import { SITE_URL } from './site'

const staticPages = [
  { loc: `${SITE_URL}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE_URL}/mixing`, changefreq: 'monthly', priority: '0.7' },
  { loc: `${SITE_URL}/enquiries`, changefreq: 'monthly', priority: '0.6' },
] as const

export function buildSitemapXml() {
  const urls = staticPages
    .map(
      (page) => `  <url>
    <loc>${page.loc}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}
