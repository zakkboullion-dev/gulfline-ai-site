import type Anthropic from '@anthropic-ai/sdk'
import * as z from 'zod/v4'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import type { Book } from './book'
import { priceItem, type Pricing } from './price'

// A job description or a pasted customer PO in, a priced draft invoice out. Claude reads
// the request and says which known item each line is (or that it is new); the prices
// then come from priceItem, so the model cannot invent one.

const Match = z.object({
  customer: z.string().nullable(),
  new_customer_name: z.string().nullable(),
  po_number: z.string().nullable(),
  job: z.string(),
  same_as_doc: z.string().nullable(),
  lines: z.array(
    z.object({
      item_key: z.string().nullable(),
      description: z.string(),
      qty: z.number().nullable(),
      unit: z.string(),
    }),
  ),
  questions: z.array(z.string()),
})

export type DraftLine = {
  itemKey: string | null
  partNumber: string | null
  description: string
  qty: number | null
  unit: string
  pricing: Pricing
}

export type Draft = {
  customer: string | null
  newCustomer: boolean
  billTo: string | null
  poNumber: string | null
  job: string
  sameAs: string | null
  invoiceNumber: string | null
  lines: DraftLine[]
  questions: string[]
}

function catalog(book: Book) {
  return book.items.map((i) => `${i.key} | ${i.kind} | ${i.partNumber ?? '-'} | ${i.name}`).join('\n')
}

function pastJobs(book: Book) {
  return book.docs
    .map((d) => `${d.ref} | ${d.date} | ${d.customer} | ${d.job ?? '-'}\n  ${d.lines.map((l) => `${l.key} x${l.qty ?? '?'}`).join(', ')}`)
    .join('\n')
}

function prompt(business: string, book: Book, request: string) {
  return `You help the office of ${business}, an industrial control-panel shop, turn a job into a draft invoice. Read the request and list what should be billed. Prices are added afterwards from the shop's records, so do not price anything.

Known customers:
${book.customers.join('\n')}

Known items (key | kind | part number | name):
${catalog(book)}

Past quotes and invoices (ref | date | customer | job, then item key x qty):
${pastJobs(book)}

Rules:
- customer: the matching name from the known customers list, exactly as written there, or null if it is not one of them (then put the name given in new_customer_name).
- For each thing to bill, set item_key to the matching known item key, copied exactly. Match on part number, or on what the item is (size, rating, type). If nothing known matches, use null and describe the item.
- Labor, engineering, freight, a UL label: use those known keys when the request asks for them or plainly needs them (a panel shipped to a plant needs freight; a UL 508A panel needs the label).
- If the request says "same as" or "like" a past job, copy that job's lines and quantities (set same_as_doc to its ref), then apply any changes the request makes.
- qty: from the request. If the request leaves a quantity out (for example labor hours) and no past job gives it, use null and add a question. "As required" with an estimate: use the estimate.
- unit: ea, hr, spool, lot, as fits.
- description: what the line is, in the words an invoice would use, including the part number for parts.
- questions: short questions for the office about anything missing or unclear. Empty if none.

<request>
${request}
</request>`
}

export async function draftInvoice(client: Anthropic, business: string, book: Book, request: string): Promise<Draft> {
  const response = await client.beta.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: betaZodOutputFormat(Match) },
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt(business, book, request) }] }],
  })
  if (response.stop_reason === 'refusal' || !response.parsed_output) throw new Error(`no result (${response.stop_reason})`)
  const m = response.parsed_output

  const customer = m.customer && book.customers.includes(m.customer) ? m.customer : null
  const items = new Map(book.items.map((i) => [i.key, i]))
  const lastDoc = customer ? [...book.docs].reverse().find((d) => d.customer === customer && d.billTo) : undefined

  // Parts first, then labor, engineering, fees and freight, as the shop's invoices run.
  const order = ['part', 'other', 'labor', 'engineering', 'fee', 'freight']
  const rank = (k: string | null) => order.indexOf((k && items.get(k)?.kind) || 'part')
  const sorted = m.lines.slice(0, 60).map((l, i) => ({ l, i })).sort((a, b) => rank(a.l.item_key) - rank(b.l.item_key) || a.i - b.i)
  const lines: DraftLine[] = sorted.map(({ l }) => {
    const item = l.item_key ? items.get(l.item_key) : undefined
    return {
      itemKey: item?.key ?? null,
      partNumber: item?.partNumber ?? null,
      description: l.description.slice(0, 160),
      qty: l.qty !== null && Number.isFinite(l.qty) && l.qty > 0 ? l.qty : null,
      unit: l.unit.slice(0, 12) || 'ea',
      pricing: priceItem(book, item, customer),
    }
  })

  return {
    customer,
    newCustomer: !customer,
    billTo: lastDoc?.billTo ?? (customer ? customer : m.new_customer_name),
    poNumber: m.po_number?.slice(0, 40) || null,
    job: m.job.slice(0, 120),
    sameAs: m.same_as_doc,
    invoiceNumber: book.nextInvoiceNumber,
    lines,
    questions: m.questions.slice(0, 6).map((q) => q.slice(0, 200)),
  }
}
