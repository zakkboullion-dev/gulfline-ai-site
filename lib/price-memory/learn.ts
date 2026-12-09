import type Anthropic from '@anthropic-ai/sdk'
import * as z from 'zod/v4'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { extractPrices } from './extract'
import type { Business, PriceRecord, SourceEmail } from './types'

// Reads a whole inbox into price records: every email through extractPrices (a few at
// a time), then one pass that joins items the emails name differently. A vendor's
// casual "12 black is $149" has no part number, so on its own it would not line up
// with the MTW12-BK-500 on the shop's invoices; this pass ties the two together.

const Same = z.object({
  matches: z.array(z.object({ key: z.string(), same_as: z.string().nullable() })),
})

async function joinUnnumbered(client: Anthropic, records: PriceRecord[]): Promise<PriceRecord[]> {
  const numbered = new Map<string, { partNumber: string; name: string }>()
  const loose = new Map<string, string>()
  for (const r of records) {
    if (r.kind !== 'part') continue
    if (r.partNumber) numbered.set(r.key, { partNumber: r.partNumber, name: r.name })
    else loose.set(r.key, r.name)
  }
  if (!loose.size || !numbered.size) return records

  const response = await client.beta.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(Same) },
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `An industrial control-panel shop's price records name some parts without a part number. For each such item, say which part-numbered item it is the same product as, or null if none is. Vendors often name a product loosely in a quick email ("14 black is $104 a spool"), leaving out words like the package size; count it as the same product when everything the name does say (type, size, rating, color) matches one part-numbered item and nothing contradicts it.

Items without a part number (key | name):
${[...loose].map(([k, n]) => `${k} | ${n}`).join('\n')}

Part-numbered items (key | part number | name):
${[...numbered].map(([k, v]) => `${k} | ${v.partNumber} | ${v.name}`).join('\n')}

Return one entry per item without a part number, with same_as set to the matching part-numbered key copied exactly.`,
          },
        ],
      },
    ],
  })
  const out = response.parsed_output
  if (!out) return records
  const map = new Map(out.matches.filter((m) => m.same_as && numbered.has(m.same_as) && loose.has(m.key)).map((m) => [m.key, m.same_as!]))
  return records.map((r) => {
    const to = map.get(r.key)
    return to ? { ...r, key: to, partNumber: numbered.get(to)!.partNumber } : r
  })
}

export async function learnFromEmails(
  client: Anthropic,
  business: Business,
  emails: SourceEmail[],
  onEmail?: (email: SourceEmail, found: number) => void,
): Promise<PriceRecord[]> {
  const results: PriceRecord[][] = new Array(emails.length)
  let next = 0
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (next < emails.length) {
        const i = next++
        let lastErr: unknown
        for (let attempt = 0; attempt < 3 && !results[i]; attempt++) {
          try {
            results[i] = await extractPrices(client, business, emails[i])
          } catch (err) {
            lastErr = err
          }
        }
        if (!results[i]) throw lastErr
        onEmail?.(emails[i], results[i].length)
      }
    }),
  )
  return joinUnnumbered(client, results.flat())
}
