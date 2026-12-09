import type Anthropic from '@anthropic-ai/sdk'
import * as z from 'zod/v4'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { itemKey } from './keys'
import { ALL_CUSTOMERS, type Business, type PriceRecord, type SourceEmail } from './types'

// One email in, every price in it out. The email's attachments (an invoice PDF's text,
// say) are read with it. An email with no prices gives an empty list.

const Extracted = z.object({
  doc_type: z.enum(['vendor_quote', 'vendor_order', 'customer_quote', 'customer_invoice', 'rate_notice', 'other']),
  doc_ref: z.string().nullable(),
  counterparty: z.string().nullable(),
  job: z.string().nullable(),
  bill_to: z.string().nullable(),
  items: z.array(
    z.object({
      side: z.enum(['paid', 'charged']),
      kind: z.enum(['part', 'labor', 'engineering', 'freight', 'fee', 'other']),
      part_number: z.string().nullable(),
      name: z.string(),
      description: z.string(),
      qty: z.number().nullable(),
      unit: z.string(),
      unit_price: z.number(),
      known_key: z.string().nullable(),
    }),
  ),
})

/** An item the business already has on record: "key | part number | name". */
export type KnownItem = { key: string; partNumber: string | null; name: string }

const NL = String.fromCharCode(10)

function prompt(business: Business, known: KnownItem[]) {
  const knownBlock = known.length
    ? `

Items already on record (key | part number | name):
${known.map((k) => `${k.key} | ${k.partNumber ?? '-'} | ${k.name}`).join(NL)}

- known_key: if an item is the same thing as one already on record (same part number, or plainly the same product even when the email gives no part number, such as "12 black" wire meaning the 12 AWG black MTW spool), copy that key exactly. Otherwise null.`
    : `

- known_key: always null.`
  return promptBody(business) + knownBlock
}

function promptBody(business: Business) {
  return `You are reading one email from the inbox of ${business.name}, a business that builds and sells industrial electrical control panels. Its own addresses are: ${business.addresses.join(', ')}.

Pull out every price in the email and its attachments, so the business can look up later what it paid for things and what it charged customers.

- side "paid": a price the business pays a vendor (vendor quotes, order confirmations, price notices from suppliers, freight quotes, a forwarded vendor offer).
- side "charged": a price the business quotes or bills its customers (its own quotes and invoices, its rate notices, a customer confirming an agreed rate).
- counterparty: the other company, by company name only (for example "Bayline Chemical", not "Bayline Chemical - Plant 2" and not a person). If the email sets a price for all customers, such as a rate notice sent to every customer, use exactly "All customers".
- doc_ref: the quote, invoice, order or agreement number if there is one.
- job: the job or project the prices are for, in a few words, if the email says.
- bill_to: for the business's own invoices and quotes, the bill-to block as written. Otherwise null.
- kind: "part" for anything with a part or catalog number, and other materials; "labor" for shop, field or service labor; "engineering" for engineering, design or drawings; "freight" for shipping and delivery; "fee" for fixed charges such as a UL label or trip charge.
- part_number: the part or catalog number exactly as written, or null.
- name: a short plain name for the item that would read the same across emails, such as "PowerFlex 525 drive, 5HP 480V", "Shop labor", "Engineering and drawings", "UL 508A label", "Freight".
- description: the item as the email describes it.
- qty and unit: as written (unit such as "ea", "hr", "spool"). qty null if not given.
- unit_price: the price for one unit in dollars, as a number.

Only include prices the email actually states. Do not include totals, subtotals, tax lines or percentages. An announced percentage increase with no prices gives no items. If the email has no prices at all, return an empty items list and doc_type "other".`
}

function emailText(e: Pick<SourceEmail, 'date' | 'from' | 'to' | 'subject' | 'body' | 'attachments'>) {
  const parts = [`Date: ${e.date}`, `From: ${e.from}`, `To: ${e.to}`, `Subject: ${e.subject}`, '', e.body]
  for (const a of e.attachments ?? []) parts.push('', `--- Attachment: ${a.name} ---`, a.text)
  return parts.join('\n')
}

function domainOf(address: string) {
  const m = address.match(/@([\w.-]+)/)
  return m ? m[1].toLowerCase() : null
}

/** The other party's email domain, or null when both ends belong to the business. */
export function partyDomain(business: Business, email: Pick<SourceEmail, 'from' | 'to'>) {
  const ours = (d: string | null) => !!d && business.addresses.some((a) => a.toLowerCase().replace(/^.*@/, '') === d)
  const from = domainOf(email.from)
  const to = domainOf(email.to)
  if (from && !ours(from)) return from
  if (to && !ours(to)) return to
  return null
}

export async function extractPrices(client: Anthropic, business: Business, email: SourceEmail, known: KnownItem[] = []): Promise<PriceRecord[]> {
  const response = await client.beta.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(Extracted) },
    messages: [{ role: 'user', content: [{ type: 'text', text: `${prompt(business, known)}\n\n<email>\n${emailText(email)}\n</email>` }] }],
  })
  if (response.stop_reason === 'refusal' || !response.parsed_output) throw new Error(`no result (${response.stop_reason})`)

  const out = response.parsed_output
  const knownByKey = new Map(known.map((k) => [k.key, k]))
  const domain = partyDomain(business, email)
  return out.items
    .filter((it) => Number.isFinite(it.unit_price) && it.unit_price > 0)
    .map((it, i) => ({
      id: `${email.id}-${i + 1}`,
      emailId: email.id,
      date: email.date,
      side: it.side,
      docType: out.doc_type,
      docRef: out.doc_ref?.slice(0, 40) || null,
      counterparty: (out.counterparty || 'Unknown').slice(0, 80),
      partyDomain: out.counterparty === ALL_CUSTOMERS ? null : domain,
      job: out.job?.slice(0, 120) || null,
      billTo: out.bill_to?.slice(0, 300) || null,
      kind: it.kind,
      partNumber: it.part_number?.slice(0, 40) || (it.known_key ? knownByKey.get(it.known_key)?.partNumber : null) || null,
      name: it.name.slice(0, 80),
      description: it.description.slice(0, 160),
      qty: it.qty,
      unit: it.unit.slice(0, 12) || 'ea',
      unitPrice: Math.round(it.unit_price * 100) / 100,
      key: it.known_key && knownByKey.has(it.known_key) ? it.known_key : itemKey(it.kind, it.part_number, it.name),
    }))
}
