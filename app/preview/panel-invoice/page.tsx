import type { Metadata } from 'next'
import { PanelInvoice } from '@/components/panel-invoice'
import { emails, records, shop } from '@/lib/panel-demo/shop'

// Demo of the invoice helper for an industrial control-panel shop, on made-up sample
// data. Not linked from the site and kept out of search (not in the sitemap either).
export const metadata: Metadata = {
  title: 'Invoice helper demo | Gulfline AI',
  description: 'Draft invoices from your own email price history.',
  robots: { index: false, follow: false },
}

export default function PanelInvoicePage() {
  return <PanelInvoice shop={{ name: shop.name, address: shop.address, phone: shop.phone, email: shop.email }} emails={emails} records={records} />
}
