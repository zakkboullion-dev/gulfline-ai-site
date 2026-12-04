import React from "react"
import type { Metadata, Viewport } from 'next'
import { Inter, Barlow } from 'next/font/google'

import './globals.css'
import { BartWidget } from '@/components/bart-widget'
import { Tracking } from '@/components/tracking'
import { liveSocials, shareImage } from '@/lib/site'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const barlow = Barlow({ 
  subsets: ['latin'],
  variable: '--font-barlow',
  display: 'swap',
  // 900 was loaded but never used. Italic is used (hero accents, quotes), so it stays.
  weight: ['500', '600', '700', '800'],
  style: ['normal', 'italic'],
})

// Site-wide defaults. Each page sets its own title, description, canonical and share
// data (pageMetadata in lib/site.ts). These only show on pages that don't, such as the
// 404, so they deliberately differ from the homepage's.
export const metadata: Metadata = {
  title: 'Gulfline AI | Web Design & AI Tools in Lake Charles, LA',
  description: 'Gulfline AI is a Lake Charles, Louisiana team for website design and hosting, CRM integration, analytics, and AI tools.',
  metadataBase: new URL('https://gulflineai.com'),
  openGraph: {
    siteName: 'Gulfline AI',
    locale: 'en_US',
    type: 'website',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    images: [shareImage.url],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/images/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/images/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/images/favicon-48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [
      { url: '/images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'mask-icon', url: '/images/logo-g-mark.png' },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': 'https://gulflineai.com/#business',
  name: 'Gulfline AI',
  url: 'https://gulflineai.com',
  logo: 'https://gulflineai.com/images/icon-512.png',
  image: 'https://gulflineai.com/images/og.png',
  email: 'gulflineai@gmail.com',
  telephone: '+1-337-287-0105',
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'gulflineai@gmail.com',
    telephone: '+1-337-287-0105',
    contactType: 'customer service',
    areaServed: 'US',
    availableLanguage: 'English',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lake Charles',
    addressRegion: 'LA',
    addressCountry: 'US',
    postalCode: '70601',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 30.2266,
    longitude: -93.2174,
  },
  areaServed: [
    { '@type': 'City', name: 'Lake Charles' },
    { '@type': 'State', name: 'Louisiana' },
    { '@type': 'Country', name: 'United States' },
  ],
  priceRange: '$$',
  openingHours: 'Mo-Fr 09:00-17:00',
  sameAs: liveSocials.map((s) => s.url),
  description: 'Gulfline AI is a Lake Charles, Louisiana web development and AI automation company. We build and host business websites, integrate CRMs, build analytics dashboards, and connect the programs a business already uses.',
  knowsAbout: [
    'Web Development',
    'Website Design',
    'Shopify Development',
    'AI Chatbots',
    'Lead Automation',
    'CRM Integration',
    'Website Hosting',
    'Data Analytics',
    'Custom Software Integrations',
    'Web Applications',
    'Client Portals',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        <BartWidget />
        <Tracking />
      </body>
    </html>
  )
}
