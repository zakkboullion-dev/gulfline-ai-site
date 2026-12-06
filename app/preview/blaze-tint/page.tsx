import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TintPreview } from '@/components/tint-preview'
import { getShop } from '@/lib/tint'

// Demo of the AI tint preview, branded for Blaze Tint. Not linked from the site and
// kept out of search (not in the sitemap either).
export const metadata: Metadata = {
  title: 'See your car with tint | Blaze Tint',
  description: 'Upload a photo of your vehicle and preview every tint shade before you book.',
  robots: { index: false, follow: false },
}

export default function BlazeTintPreviewPage() {
  const shop = getShop('blaze-tint')
  if (!shop) notFound()
  return <TintPreview shop={shop} />
}
