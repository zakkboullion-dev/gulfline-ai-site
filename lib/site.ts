import type { Metadata } from 'next'

// Site-wide facts that more than one page needs.

// Social profiles. Leave a URL empty until the account is live: empty entries are
// not rendered, so the site never shows a dead link.
export const socials: { label: string; url: string }[] = [
  { label: 'Instagram', url: 'https://www.instagram.com/gulflineai/' },
  { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597073901112' },
  { label: 'TikTok', url: '' },
]

export const liveSocials = socials.filter((s) => s.url)

// The link-preview image (1200x630) used by every page.
export const shareImage = { url: '/images/og.png', width: 1200, height: 630, alt: 'Gulfline AI' }

// Per-page metadata: its own title, description, canonical address and share data.
// A page's openGraph/twitter block replaces the layout's whole block in Next.js, so the
// image and site name are repeated here rather than inherited.
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Gulfline AI',
      locale: 'en_US',
      type: 'website',
      images: [shareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [shareImage.url],
    },
  }
}

// The two monthly plans after the free build. Source of truth: company/offers.md in the hub.
// Care's turnaround and cancellation terms are not decided yet, so neither is stated here.
export type Plan = { name: string; tag: string; price: string; summary: string; points: string[]; note?: string; highlight?: boolean }

export const plans: Plan[] = [
  {
    name: 'Hosting',
    tag: 'Standard',
    price: '$29.99',
    summary: 'Keeps your site online. Edits are quoted separately, so you only pay for what you ask for.',
    points: ['Hosting and SSL', 'Edits quoted before we touch anything', 'Cancel anytime, no minimum'],
  },
  {
    name: 'Care',
    tag: 'Optional step up',
    price: '$79',
    summary: 'Hosting plus small changes handled for you. Text or email what you want changed and we take care of it.',
    points: ['Hosting and SSL', 'Up to 30 minutes of edits a month (unused time does not roll over)', 'A short monthly note on what was done and that your site is up'],
    note: 'New pages, redesigns, stores, apps and integrations are quoted separately.',
    highlight: true,
  },
]
