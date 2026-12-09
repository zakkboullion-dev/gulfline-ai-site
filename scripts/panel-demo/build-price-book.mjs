// Reads every email in lib/panel-demo/emails.json into lib/panel-demo/price-book.json,
// through the demo's own development-only route (so it is the same code the page uses).
// Needs the dev server running with ANTHROPIC_API_KEY in .env.local:
//
//   npm run dev            (in one terminal)
//   node scripts/panel-demo/build-price-book.mjs [http://localhost:3000]
//
// About a minute and a few cents per email.

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const base = process.argv[2] || 'http://localhost:3000'

const res = await fetch(`${base}/api/panel-invoice/build`, {
  method: 'POST',
  headers: { 'user-agent': 'gulfline-price-book-builder' },
  signal: AbortSignal.timeout(300_000),
})
const data = await res.json().catch(() => ({}))
if (!data.ok) {
  console.error(`failed: ${res.status} ${data.error ?? ''}`)
  process.exit(1)
}
console.log(data.log.join('\n'))
writeFileSync(join(root, 'lib', 'panel-demo', 'price-book.json'), JSON.stringify({ builtAt: new Date().toISOString(), seconds: data.seconds, records: data.records }, null, 2))
console.log(`\n${data.records.length} prices from ${data.log.length} emails in ${data.seconds} s`)
