import { pageMetadata } from '@/lib/site'

// The contact page is a client component and can't export metadata, so it lives here.
export const metadata = pageMetadata({
  title: 'Contact Gulfline AI | Free Website Quote in Lake Charles, LA',
  description: 'Tell us about your business and what you need online. Gulfline AI is a Lake Charles web design team: free website builds, $29.99/mo hosting, and custom work quoted up front.',
  path: '/contact',
})

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
