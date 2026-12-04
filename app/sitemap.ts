import { MetadataRoute } from 'next'

// lastModified is the date each page's content last really changed. Google only trusts
// lastmod when it is accurate, so update a page's date when you change that page,
// rather than using new Date() (which stamps every page with the deploy time).
// /content and /solutions are kept out on purpose (noindex until they are rewritten).
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://gulflineai.com'
  return [
    { url: baseUrl, lastModified: new Date('2026-12-04'), changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/free-website`, lastModified: new Date('2026-12-04'), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/services`, lastModified: new Date('2026-12-04'), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/portfolio`, lastModified: new Date('2026-08-11'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/nonprofit`, lastModified: new Date('2026-07-28'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: new Date('2026-12-04'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: new Date('2026-11-22'), changeFrequency: 'yearly', priority: 0.8 },
    { url: `${baseUrl}/privacy`, lastModified: new Date('2026-11-22'), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date('2026-06-02'), changeFrequency: 'yearly', priority: 0.3 },
  ]
}
