import type { Business, PriceRecord, SourceEmail } from '@/lib/price-memory/types'
import emailsFile from './emails.json'
import bookFile from './price-book.json'

// The made-up panel shop the invoice helper demo runs on (scripts/panel-demo). When the
// real client's emails come in, they replace emails.json and price-book.json is rebuilt
// with scripts/panel-demo/build-price-book.mjs.

export const shop: Business & { address: string; phone: string; email: string } = {
  name: 'Demo Panel Co.',
  addresses: ['office@demopanel.example', 'ray@demopanel.example', 'customers@demopanel.example', 'demopanel.example'],
  address: '1200 Industrial Pkwy, Lake Charles, LA 70601',
  phone: '(337) 555-0142',
  email: 'office@demopanel.example',
}

export const emails = emailsFile.emails as SourceEmail[]
export const records = bookFile.records as PriceRecord[]
export const bookBuiltAt = bookFile.builtAt as string | null
