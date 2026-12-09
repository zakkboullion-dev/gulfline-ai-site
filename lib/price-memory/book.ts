import { ALL_CUSTOMERS, type ItemKind, type PriceRecord } from './types'

// The price book: every record grouped by item, plus what can be learned across items
// (each customer's usual markup, the next invoice number, past jobs).

export type BookItem = {
  key: string
  kind: ItemKind
  partNumber: string | null
  name: string
  records: PriceRecord[] // oldest first
  lastPaid: PriceRecord | null
  lastCharged: PriceRecord | null
}

export type PastDoc = {
  ref: string
  date: string
  customer: string
  job: string | null
  billTo: string | null
  emailId: string
  lines: { key: string; name: string; qty: number | null; unitPrice: number }[]
}

export type Book = {
  items: BookItem[]
  customers: string[]
  vendors: string[]
  /** Median of charged price / cost at the time, for parts. */
  markup: { overall: number | null; byCustomer: Record<string, number> }
  docs: PastDoc[]
  nextInvoiceNumber: string | null
}

const byDate = (a: PriceRecord, b: PriceRecord) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
const last = <T,>(xs: T[]) => (xs.length ? xs[xs.length - 1] : null)

function median(xs: number[]) {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

/** One spelling per company: emails from the same domain take its most used name. */
function unifyCompanies(all: PriceRecord[]) {
  const counts = new Map<string, Map<string, number>>()
  for (const r of all) {
    if (!r.partyDomain || r.counterparty === ALL_CUSTOMERS) continue
    const c = counts.get(r.partyDomain) ?? new Map<string, number>()
    c.set(r.counterparty, (c.get(r.counterparty) ?? 0) + 1)
    counts.set(r.partyDomain, c)
  }
  const canon = new Map<string, string>()
  for (const [d, c] of counts) {
    canon.set(d, [...c].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0][0])
  }
  return all.map((r) => (r.partyDomain && canon.has(r.partyDomain) && r.counterparty !== ALL_CUSTOMERS ? { ...r, counterparty: canon.get(r.partyDomain)! } : r))
}

export function buildBook(all: PriceRecord[]): Book {
  const records = unifyCompanies(all).sort(byDate)
  const groups = new Map<string, PriceRecord[]>()
  for (const r of records) {
    const g = groups.get(r.key)
    if (g) g.push(r)
    else groups.set(r.key, [r])
  }

  const items: BookItem[] = [...groups.entries()].map(([key, recs]) => {
    const named = last(recs.filter((r) => r.side === 'charged')) ?? last(recs)!
    return {
      key,
      kind: recs[0].kind,
      partNumber: last(recs.filter((r) => r.partNumber))?.partNumber ?? null,
      name: named.name,
      records: recs,
      lastPaid: last(recs.filter((r) => r.side === 'paid')),
      lastCharged: last(recs.filter((r) => r.side === 'charged')),
    }
  })
  const order: ItemKind[] = ['part', 'labor', 'engineering', 'fee', 'freight', 'other']
  items.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.name.localeCompare(b.name))

  const customers = [...new Set(records.filter((r) => r.side === 'charged' && r.counterparty !== ALL_CUSTOMERS).map((r) => r.counterparty))].sort()
  const vendors = [...new Set(records.filter((r) => r.side === 'paid').map((r) => r.counterparty))].sort()

  // Markup: each charged part against the latest cost on or before the day it was charged.
  const ratios: Record<string, number[]> = {}
  const allRatios: number[] = []
  for (const r of records) {
    if (r.side !== 'charged' || r.kind !== 'part') continue
    const cost = last((groups.get(r.key) ?? []).filter((p) => p.side === 'paid' && p.date <= r.date))
    if (!cost || cost.unitPrice <= 0) continue
    const ratio = r.unitPrice / cost.unitPrice
    if (ratio < 0.8 || ratio > 3) continue
    ;(ratios[r.counterparty] ??= []).push(ratio)
    allRatios.push(ratio)
  }
  const byCustomer: Record<string, number> = {}
  for (const [c, xs] of Object.entries(ratios)) if (xs.length >= 3) byCustomer[c] = median(xs)!

  // Past jobs, so "same as the last one" can be drafted.
  const docMap = new Map<string, PastDoc>()
  for (const r of records) {
    if (r.side !== 'charged' || !(r.docType === 'customer_invoice' || r.docType === 'customer_quote') || !r.docRef) continue
    const id = `${r.docRef}|${r.emailId}`
    let d = docMap.get(id)
    if (!d) {
      d = { ref: r.docRef, date: r.date, customer: r.counterparty, job: r.job, billTo: r.billTo, emailId: r.emailId, lines: [] }
      docMap.set(id, d)
    }
    d.lines.push({ key: r.key, name: r.name, qty: r.qty, unitPrice: r.unitPrice })
  }
  const docs = [...docMap.values()].sort((a, b) => a.date.localeCompare(b.date))

  let nextInvoiceNumber: string | null = null
  const invs = docs.filter((d) => records.some((r) => r.emailId === d.emailId && r.docType === 'customer_invoice'))
  const nums = invs.map((d) => d.ref.match(/^(.*?)(\d+)$/)).filter((m): m is RegExpMatchArray => !!m)
  if (nums.length) {
    const top = nums.reduce((a, b) => (Number(b[2]) > Number(a[2]) ? b : a))
    nextInvoiceNumber = `${top[1]}${String(Number(top[2]) + 1).padStart(top[2].length, '0')}`
  }

  return { items, customers, vendors, markup: { overall: median(allRatios), byCustomer }, docs, nextInvoiceNumber }
}
