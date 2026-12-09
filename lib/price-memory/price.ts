import type { Book, BookItem } from './book'
import { ALL_CUSTOMERS, type PriceRecord } from './types'

// Prices one line from the book by fixed rules, so every number on a draft traces back to
// an email. Claude only decides which item a line is; it never sets a price.
//
// Parts, for customer C:
//   1. What C was last charged, unless that is now under the latest cost times C's usual
//      markup: then that, flagged "cost went up" (paid more since) or "margin slipped"
//      (charged after the cost rose, at a price set before it).
//   2. Never sold to C: the latest cost times C's usual markup (or the overall one).
//   3. No cost on record: what any customer was last charged.
// Labor, engineering, fees and freight: C's latest rate, or the latest rate announced to
// all customers, whichever is newer; else the latest anyone was charged.

export type Basis = 'last_charged' | 'cost_up' | 'margin_low' | 'cost_markup' | 'other_customer' | 'rate' | 'none'

export type Pricing = {
  unitPrice: number | null
  basis: Basis
  reason: string
  /** Emails the number comes from, newest first. */
  sources: { emailId: string; label: string }[]
  /** Set when the line needs a person to look at it. */
  flag: string | null
}

const last = <T,>(xs: T[]) => (xs.length ? xs[xs.length - 1] : null)
export const roundPrice = (n: number) => (n >= 100 ? Math.round(n) : Math.round(n * 100) / 100)
const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 })
const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const pct = (m: number) => `${Math.round((m - 1) * 100)}%`
const label = (r: PriceRecord) => `${r.side === 'paid' ? 'Paid' : 'Charged'} ${r.counterparty} ${usd(r.unitPrice)}, ${day(r.date)}${r.docRef ? ` (${r.docRef})` : ''}`
const src = (...rs: (PriceRecord | null)[]) => rs.filter((r): r is PriceRecord => !!r).map((r) => ({ emailId: r.emailId, label: label(r) }))

export function markupFor(book: Book, customer: string | null) {
  const own = customer ? book.markup.byCustomer[customer] : undefined
  return { m: own ?? book.markup.overall ?? 1.3, own: own !== undefined }
}

export function priceItem(book: Book, item: BookItem | undefined, customer: string | null): Pricing {
  if (!item) return { unitPrice: null, basis: 'none', reason: 'Not in the price history. Enter a price.', sources: [], flag: 'No price on record' }

  const charged = item.records.filter((r) => r.side === 'charged')
  const paid = item.lastPaid

  if (item.kind !== 'part') {
    const mine = last(charged.filter((r) => r.counterparty === customer || r.counterparty === ALL_CUSTOMERS))
    if (mine) {
      const whose = mine.counterparty === ALL_CUSTOMERS ? 'Standard rate' : `${customer}'s rate`
      return { unitPrice: mine.unitPrice, basis: 'rate', reason: `${whose}, from ${day(mine.date)}${mine.docRef ? ` (${mine.docRef})` : ''}.`, sources: src(mine), flag: null }
    }
    const any = last(charged)
    if (any) return { unitPrice: any.unitPrice, basis: 'other_customer', reason: `Last charged to ${any.counterparty}, ${day(any.date)}.`, sources: src(any), flag: null }
    if (paid) {
      const { m } = markupFor(book, customer)
      return { unitPrice: roundPrice(paid.unitPrice * m), basis: 'cost_markup', reason: `Cost ${usd(paid.unitPrice)} (${paid.counterparty}, ${day(paid.date)}) + ${pct(m)} markup.`, sources: src(paid), flag: null }
    }
    return { unitPrice: null, basis: 'none', reason: 'No rate on record. Enter a price.', sources: [], flag: 'No price on record' }
  }

  const { m, own } = markupFor(book, customer)
  const markupWord = own ? `${customer}'s usual ${pct(m)} markup` : `your usual ${pct(m)} markup`
  const toCustomer = customer ? last(charged.filter((r) => r.counterparty === customer)) : null

  if (toCustomer) {
    const fresh = paid ? roundPrice(paid.unitPrice * m) : 0
    if (paid && fresh > toCustomer.unitPrice * 1.02) {
      const gap = usd(Math.round((fresh - toCustomer.unitPrice) * 100) / 100)
      if (paid.date > toCustomer.date) {
        return {
          unitPrice: fresh,
          basis: 'cost_up',
          reason: `Last charged ${customer} ${usd(toCustomer.unitPrice)} on ${day(toCustomer.date)}, but ${paid.counterparty} has charged you ${usd(paid.unitPrice)} since (${day(paid.date)}). New cost + ${markupWord}.`,
          sources: src(paid, toCustomer),
          flag: `Cost went up. Old price leaves ${gap} each on the table`,
        }
      }
      // Charged after the cost went up, but at a price set before it (an old quote honored).
      return {
        unitPrice: fresh,
        basis: 'margin_low',
        reason: `Last charged ${customer} ${usd(toCustomer.unitPrice)} on ${day(toCustomer.date)}${toCustomer.docRef ? ` (${toCustomer.docRef})` : ''}. At today's cost of ${usd(paid.unitPrice)} (${paid.counterparty}, ${day(paid.date)}) that is only ${pct(toCustomer.unitPrice / paid.unitPrice)} over cost. Priced at ${markupWord}.`,
        sources: src(paid, toCustomer),
        flag: `Margin slipped. Old price leaves ${gap} each on the table`,
      }
    }
    return { unitPrice: toCustomer.unitPrice, basis: 'last_charged', reason: `Same as you last charged ${customer}, ${day(toCustomer.date)}${toCustomer.docRef ? ` (${toCustomer.docRef})` : ''}.`, sources: src(toCustomer, paid), flag: null }
  }
  if (paid) {
    return { unitPrice: roundPrice(paid.unitPrice * m), basis: 'cost_markup', reason: `Latest cost ${usd(paid.unitPrice)} from ${paid.counterparty} (${day(paid.date)}) + ${markupWord}.`, sources: src(paid), flag: null }
  }
  const any = last(charged)
  if (any) return { unitPrice: any.unitPrice, basis: 'other_customer', reason: `No cost on record. Last charged to ${any.counterparty}, ${day(any.date)}.`, sources: src(any), flag: 'Check this price' }
  return { unitPrice: null, basis: 'none', reason: 'Not in the price history. Enter a price.', sources: [], flag: 'No price on record' }
}
