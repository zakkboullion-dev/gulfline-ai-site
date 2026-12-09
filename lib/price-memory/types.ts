// Price memory: the shared core behind the invoice helper (and, later, talk-to-quote).
// Claude reads a business's past emails once and pulls out every price in them. The
// prices become a searchable record of what the business paid and what it charged, and
// new invoices are priced from that record by plain rules, never by the model.

export type SourceEmail = {
  id: string
  date: string // YYYY-MM-DD
  from: string
  to: string
  subject: string
  body: string
  attachments: { name: string; text: string }[]
}

/** Who the business is, so Claude can tell prices it paid from prices it charged. */
export type Business = {
  name: string
  /** Addresses or domains that belong to the business itself. */
  addresses: string[]
}

export type ItemKind = 'part' | 'labor' | 'engineering' | 'freight' | 'fee' | 'other'

export type DocType = 'vendor_quote' | 'vendor_order' | 'customer_quote' | 'customer_invoice' | 'rate_notice' | 'other'

export type PriceRecord = {
  id: string
  emailId: string
  date: string
  /** paid = the business bought it; charged = the business billed or quoted it. */
  side: 'paid' | 'charged'
  docType: DocType
  docRef: string | null
  /** Vendor for paid prices, customer for charged ones, or "All customers" for a rate notice. */
  counterparty: string
  /** Email domain of the other party, used to spell one company the same way everywhere. */
  partyDomain: string | null
  job: string | null
  billTo: string | null
  kind: ItemKind
  partNumber: string | null
  /** Short plain name, e.g. "PowerFlex 525 drive, 5HP 480V" or "Shop labor". */
  name: string
  description: string
  qty: number | null
  unit: string
  unitPrice: number
  /** Groups records for the same item: part number for parts, kind + name otherwise. */
  key: string
}

export const ALL_CUSTOMERS = 'All customers'
