'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { buildBook, type BookItem } from '@/lib/price-memory/book'
import type { Draft } from '@/lib/price-memory/draft'
import type { Basis, Pricing } from '@/lib/price-memory/price'
import type { PriceRecord, SourceEmail } from '@/lib/price-memory/types'
import { draftExamples, teachExample } from '@/lib/panel-demo/examples'
import s from './panel-invoice.module.css'

// The invoice helper demo: what Claude learned from the shop's emails, a draft invoice
// priced from it, and a box to teach it one more email. Prices learned from a pasted
// email live in this tab only.

type Shop = { name: string; address: string; phone: string; email: string }
type Line = { id: number; description: string; partNumber: string | null; qty: string; unit: string; price: string; pricing: Pricing }
type Tab = 'learned' | 'draft' | 'teach'

const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
const usd0 = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0 })
const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const num = (v: string) => {
  const n = Number(v.replace(/[$,\s]/g, ''))
  return Number.isFinite(n) ? n : 0
}
const today = () => new Date().toISOString().slice(0, 10)

const BASIS: Record<Basis, { tag: string; cls: string }> = {
  last_charged: { tag: 'Same as last time', cls: 'bOk' },
  rate: { tag: 'Their rate', cls: 'bOk' },
  cost_up: { tag: 'Cost went up', cls: 'bWarn' },
  margin_low: { tag: 'Margin slipped', cls: 'bWarn' },
  cost_markup: { tag: 'Cost + markup', cls: 'bInfo' },
  other_customer: { tag: 'From another customer', cls: 'bInfo' },
  none: { tag: 'Needs a price', cls: 'bBad' },
}

function parsePasted(text: string) {
  const head: Record<string, string> = {}
  const lines = text.replace(/\r/g, '').split('\n')
  let i = 0
  for (; i < Math.min(lines.length, 8); i++) {
    const m = lines[i].match(/^(From|To|Subject|Date|Sent):\s*(.*)$/i)
    if (m) head[m[1].toLowerCase()] = m[2]
    else if (lines[i].trim() === '' && Object.keys(head).length) { i++; break }
    else if (!Object.keys(head).length) break
  }
  const body = Object.keys(head).length ? lines.slice(i).join('\n').trim() : text.trim()
  return { from: head.from ?? '', to: head.to ?? '', subject: head.subject ?? '', date: today(), body, attachments: [] }
}

export function PanelInvoice({ shop, emails: baseEmails, records: baseRecords }: { shop: Shop; emails: SourceEmail[]; records: PriceRecord[] }) {
  const [tab, setTab] = useState<Tab>('learned')
  const [extraEmails, setExtraEmails] = useState<SourceEmail[]>([])
  const [extraRecords, setExtraRecords] = useState<PriceRecord[]>([])
  const [openEmail, setOpenEmail] = useState<string | null>(null)

  const emails = useMemo(() => [...baseEmails, ...extraEmails], [baseEmails, extraEmails])
  const book = useMemo(() => buildBook([...baseRecords, ...extraRecords]), [baseRecords, extraRecords])
  const emailById = useMemo(() => new Map(emails.map((e) => [e.id, e])), [emails])

  const go = (t: Tab) => {
    setTab(t)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className={s.page}>
      <header className={`${s.bar} ${s.noPrint}`}>
        <div className={s.wrap}>
          <div className={s.brand}>
            <span className={s.mark}>DP</span>
            <span>
              <strong>{shop.name}</strong>
              <span className={s.brandSub}>Invoice helper</span>
            </span>
          </div>
          <span className={s.sample}>Sample data, made up for this demo</span>
        </div>
      </header>

      <main className={s.wrap}>
        <section className={`${s.hero} ${s.noPrint}`}>
          <h1 className={s.h1}>Invoices drafted from your own price history.</h1>
          <p className={s.lede}>
            It read {baseEmails.length} past emails and found {baseRecords.length} prices: what you paid vendors and what you charged customers. Describe a job or paste a PO, and it drafts the invoice with every price traced back to the email it came from.
          </p>
        </section>

        <nav className={`${s.tabs} ${s.noPrint}`} aria-label="Steps">
          {([
            ['learned', '1', 'What it learned'],
            ['draft', '2', 'Draft an invoice'],
            ['teach', '3', 'Teach it a new email'],
          ] as const).map(([id, n, label]) => (
            <button key={id} className={`${s.tab} ${tab === id ? s.tabOn : ''}`} onClick={() => go(id)} aria-current={tab === id ? 'step' : undefined}>
              <span className={s.tabNum}>{n}</span>
              {label}
            </button>
          ))}
        </nav>

        {tab === 'learned' && <Learned book={book} emailCount={emails.length} recordCount={baseRecords.length + extraRecords.length} onOpen={setOpenEmail} onNext={() => go('draft')} />}
        <div className={tab === 'draft' ? '' : s.hidden}>
          <DraftTab shop={shop} extra={extraRecords} onOpen={setOpenEmail} onTeach={() => go('teach')} />
        </div>
        {tab === 'teach' && (
          <Teach
            known={book.items.length}
            onLearned={(email, recs) => {
              setExtraEmails((xs) => [...xs, email])
              setExtraRecords((xs) => [...xs, ...recs])
            }}
            learned={extraRecords}
            onOpen={setOpenEmail}
            onDraft={() => go('draft')}
          />
        )}

        <p className={`${s.fine} ${s.noPrint}`}>
          Demo by Gulfline AI. {shop.name}, its customers, vendors and every price here are invented. The AI reads emails and picks which part each invoice line is; the prices themselves come only from the emails, by fixed rules, so it cannot make one up.
        </p>
      </main>

      {openEmail && emailById.get(openEmail) && <EmailView email={emailById.get(openEmail)!} onClose={() => setOpenEmail(null)} />}
    </div>
  )
}

// ---------- 1. What it learned ----------

function Learned({ book, emailCount, recordCount, onOpen, onNext }: { book: ReturnType<typeof buildBook>; emailCount: number; recordCount: number; onOpen: (id: string) => void; onNext: () => void }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const needle = q.trim().toLowerCase()
  const items = needle
    ? book.items.filter((i) => [i.name, i.partNumber ?? '', ...i.records.map((r) => `${r.counterparty} ${r.docRef ?? ''} ${r.description}`)].join(' ').toLowerCase().includes(needle))
    : book.items
  const m = book.markup
  const own = Object.entries(m.byCustomer).filter(([, v]) => m.overall && Math.abs(v - m.overall) > 0.02)

  return (
    <section>
      <div className={s.stats}>
        <Stat n={String(emailCount)} label="emails read" />
        <Stat n={String(recordCount)} label="prices found" />
        <Stat n={String(book.items.length)} label="parts and rates" />
        <Stat n={String(book.customers.length)} label="customers" />
        <Stat n={String(book.vendors.length)} label="vendors" />
        <Stat n={m.overall ? `${Math.round((m.overall - 1) * 100)}%` : '-'} label={`usual markup${own.length ? ` (${own.map(([c, v]) => `${c.split(' ')[0]} ${Math.round((v - 1) * 100)}%`).join(', ')})` : ''}`} />
      </div>

      <div className={s.card}>
        <div className={s.cardHead}>
          <div>
            <h2 className={s.h2}>Your price memory</h2>
            <p className={s.muted}>Every part and rate it found, with the last price you paid and the last price you charged. Click a row to see the full history and the emails behind it.</p>
          </div>
          <input className={s.search} placeholder="Search a part #, item or company" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the price memory" />
        </div>

        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Item</th>
                <th className={s.r}>Last paid</th>
                <th className={s.r}>Last charged</th>
                <th className={s.r}>Prices</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <ItemRow key={i.key} item={i} open={open === i.key} onToggle={() => setOpen(open === i.key ? null : i.key)} onOpen={onOpen} />
              ))}
              {!items.length && (
                <tr>
                  <td colSpan={4} className={s.empty}>Nothing matches “{q}”.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={s.nextRow}>
        <button className={s.primary} onClick={onNext}>Next: draft an invoice →</button>
      </div>
    </section>
  )
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div className={s.stat}>
      <div className={s.statN}>{n}</div>
      <div className={s.statL}>{label}</div>
    </div>
  )
}

function ItemRow({ item, open, onToggle, onOpen }: { item: BookItem; open: boolean; onToggle: () => void; onOpen: (id: string) => void }) {
  const p = item.lastPaid
  const c = item.lastCharged
  return (
    <>
      <tr className={`${s.row} ${open ? s.rowOpen : ''}`} onClick={onToggle}>
        <td>
          <div className={s.itemName}>{item.name}</div>
          {item.partNumber && <div className={s.pn}>{item.partNumber}</div>}
        </td>
        <td className={s.r}>
          {p ? (
            <>
              <div className={s.price}>{usd0(p.unitPrice)}</div>
              <div className={s.sub}>{p.counterparty}, {day(p.date)}</div>
            </>
          ) : (
            <span className={s.sub}>-</span>
          )}
        </td>
        <td className={s.r}>
          {c ? (
            <>
              <div className={s.price}>{usd0(c.unitPrice)}</div>
              <div className={s.sub}>{c.counterparty}, {day(c.date)}</div>
            </>
          ) : (
            <span className={s.sub}>-</span>
          )}
        </td>
        <td className={s.r}>
          <span className={s.count}>{item.records.length}</span>
          <span className={s.chev} aria-hidden>{open ? '▴' : '▾'}</span>
        </td>
      </tr>
      {open && (
        <tr className={s.detail}>
          <td colSpan={4}>
            <ul className={s.history}>
              {[...item.records].reverse().map((r) => (
                <li key={r.id}>
                  <span className={`${s.side} ${r.side === 'paid' ? s.sidePaid : s.sideCharged}`}>{r.side === 'paid' ? 'Paid' : 'Charged'}</span>
                  <span className={s.hPrice}>{usd0(r.unitPrice)}</span>
                  <span className={s.hWho}>
                    {r.counterparty}
                    {r.docRef ? ` · ${r.docRef}` : ''}
                    {r.qty ? ` · qty ${r.qty}` : ''}
                  </span>
                  <span className={s.hDate}>{day(r.date)}</span>
                  <button className={s.link} onClick={(e) => { e.stopPropagation(); onOpen(r.emailId) }}>Open email</button>
                </li>
              ))}
            </ul>
          </td>
        </tr>
      )}
    </>
  )
}

// ---------- 2. Draft an invoice ----------

function DraftTab({ shop, extra, onOpen, onTeach }: { shop: Shop; extra: PriceRecord[]; onOpen: (id: string) => void; onTeach: () => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [seconds, setSeconds] = useState<number | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [billTo, setBillTo] = useState('')
  const [po, setPo] = useState('')
  const [job, setJob] = useState('')
  const [tax, setTax] = useState('0')
  const nextId = useRef(1)
  const docRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!busy) return
    const t0 = Date.now()
    const t = setInterval(() => setElapsed(Math.round((Date.now() - t0) / 1000)), 500)
    return () => clearInterval(t)
  }, [busy])

  async function run() {
    if (busy || text.trim().length < 10) return
    setBusy(true)
    setElapsed(0)
    setError('')
    try {
      const res = await fetch('/api/panel-invoice/draft', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, extra }) })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) throw new Error(data.error || 'The draft could not be made. Try again.')
      const d: Draft = data.draft
      setDraft(d)
      setSeconds(data.seconds)
      setBillTo(d.billTo ?? '')
      setPo(d.poNumber ?? '')
      setJob(d.job)
      setLines(
        d.lines.map((l) => ({
          id: nextId.current++,
          description: l.description,
          partNumber: l.partNumber,
          qty: l.qty === null ? '' : String(l.qty),
          unit: l.unit,
          price: l.pricing.unitPrice === null ? '' : String(l.pricing.unitPrice),
          pricing: l.pricing,
        })),
      )
      setTimeout(() => docRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const set = (id: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const subtotal = lines.reduce((sum, l) => sum + Math.round(num(l.qty) * num(l.price) * 100) / 100, 0)
  const taxAmt = Math.round(subtotal * (num(tax) / 100) * 100) / 100
  const flagged = lines.filter((l) => l.pricing.flag || !l.qty || !l.price)
  const savedVsOld = lines.reduce((sum, l) => {
    if (l.pricing.basis !== 'cost_up' && l.pricing.basis !== 'margin_low') return sum
    const m = l.pricing.flag?.match(/leaves \$([\d,.]+) each/)
    return m ? sum + num(m[1]) * num(l.qty) : sum
  }, 0)

  return (
    <section>
      <div className={`${s.card} ${s.noPrint}`}>
        <h2 className={s.h2}>Describe the job, or paste the customer’s PO</h2>
        <p className={s.muted}>Try one of these, or type your own:</p>
        <div className={s.examples}>
          {draftExamples.map((ex) => (
            <button key={ex.label} className={s.example} onClick={() => setText(ex.text)}>
              <strong>{ex.label}</strong>
              <span>{ex.hint}</span>
            </button>
          ))}
        </div>
        <textarea className={s.textarea} rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Bayline wants 2 more 5HP drive panels like last time, 30 hrs labor each, ship to Plant 2" aria-label="Job description or customer PO" />
        <div className={s.runRow}>
          <button className={s.primary} onClick={run} disabled={busy || text.trim().length < 10}>
            {busy ? `Drafting… ${elapsed}s` : 'Draft the invoice'}
          </button>
          <span className={s.muted}>{busy ? 'Reading the job and matching each line to your price history. Usually 10 to 25 seconds.' : extra.length ? `Using ${extra.length} price${extra.length === 1 ? '' : 's'} you taught it in step 3, too.` : ''}</span>
        </div>
        {error && <p className={s.error}>{error}</p>}
      </div>

      {draft && (
        <>
          <div className={`${s.summary} ${s.noPrint}`}>
            <div>
              <strong>Drafted in {seconds}s.</strong> {lines.length} lines, {lines.length - flagged.length} priced straight from your history
              {flagged.length ? `, ${flagged.length} to check (in yellow or red)` : ''}.
              {savedVsOld > 0 && <> Using last time’s prices would have left <strong>{usd(savedVsOld)}</strong> on the table: your costs have gone up since you last charged them.</>}
            </div>
            {draft.sameAs && <div className={s.muted}>Started from {draft.sameAs}, then applied your changes.</div>}
          </div>

          {!!draft.questions.length && (
            <div className={`${s.questions} ${s.noPrint}`}>
              <strong>Questions before you send it:</strong>
              <ul>
                {draft.questions.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          )}

          <div className={s.doc} ref={docRef}>
            <div className={s.docTop}>
              <div>
                <div className={s.docShop}>{shop.name}</div>
                <div className={s.docSmall}>{shop.address}</div>
                <div className={s.docSmall}>{shop.phone} · {shop.email}</div>
              </div>
              <div className={s.docMeta}>
                <div className={s.docTitle}>INVOICE <span className={s.draftTag}>DRAFT</span></div>
                <div>No. {draft.invoiceNumber ?? '-'}</div>
                <div>Date {new Date().toLocaleDateString('en-US')}</div>
                <label className={s.metaField}>Customer PO <input value={po} onChange={(e) => setPo(e.target.value)} /></label>
              </div>
            </div>

            <div className={s.docParties}>
              <label className={s.billTo}>
                <span className={s.docLabel}>Bill to {draft.newCustomer && <em className={s.newCust}>new customer</em>}</span>
                <textarea rows={4} value={billTo} onChange={(e) => setBillTo(e.target.value)} />
              </label>
              <label className={s.jobField}>
                <span className={s.docLabel}>Job</span>
                <input value={job} onChange={(e) => setJob(e.target.value)} />
              </label>
            </div>

            <table className={s.lines}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th className={s.r}>Qty</th>
                  <th className={s.r}>Rate</th>
                  <th className={s.r}>Amount</th>
                  <th className={s.noPrint} aria-label="Remove" />
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => {
                  const b = BASIS[l.pricing.basis]
                  const amt = Math.round(num(l.qty) * num(l.price) * 100) / 100
                  const warn = !l.qty || !l.price || l.pricing.flag
                  return (
                    <tr key={l.id} className={warn ? (l.pricing.basis === 'none' || !l.price ? s.lineBad : s.lineWarn) : ''}>
                      <td>
                        <input className={s.descIn} value={l.description} onChange={(e) => set(l.id, { description: e.target.value })} aria-label="Description" />
                        <div className={`${s.why} ${s.noPrint}`}>
                          <span className={`${s.badge} ${s[b.cls]}`}>{b.tag}</span>
                          <span>{l.pricing.reason}</span>
                          {l.pricing.flag && <span className={s.flag}>{l.pricing.flag}.</span>}
                          {!l.qty && <span className={s.flag}>Enter a quantity.</span>}
                          {l.pricing.sources.map((src) => (
                            <button key={src.label} className={s.link} onClick={() => onOpen(src.emailId)}>{src.label}</button>
                          ))}
                          {l.pricing.basis === 'none' && <button className={s.link} onClick={onTeach}>Teach it this price from an email</button>}
                        </div>
                      </td>
                      <td className={s.r}>
                        <input className={s.numIn} inputMode="decimal" value={l.qty} onChange={(e) => set(l.id, { qty: e.target.value })} aria-label="Quantity" />
                        <div className={s.unit}>{l.unit}</div>
                      </td>
                      <td className={s.r}>
                        <input className={s.numIn} inputMode="decimal" value={l.price} placeholder="price" onChange={(e) => set(l.id, { price: e.target.value })} aria-label="Rate" />
                      </td>
                      <td className={`${s.r} ${s.amt}`}>{l.qty && l.price ? usd(amt) : '-'}</td>
                      <td className={s.noPrint}>
                        <button className={s.x} onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} aria-label={`Remove ${l.description}`}>×</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <button
              className={`${s.secondary} ${s.noPrint}`}
              onClick={() => setLines((ls) => [...ls, { id: nextId.current++, description: '', partNumber: null, qty: '1', unit: 'ea', price: '', pricing: { unitPrice: null, basis: 'none', reason: 'Added by hand.', sources: [], flag: null } }])}
            >
              + Add a line
            </button>

            <div className={s.totals}>
              <div><span>Subtotal</span><span>{usd(subtotal)}</span></div>
              <div>
                <span>
                  Sales tax <input className={s.taxIn} inputMode="decimal" value={tax} onChange={(e) => setTax(e.target.value)} aria-label="Sales tax percent" />%
                </span>
                <span>{usd(taxAmt)}</span>
              </div>
              <div className={s.total}><span>Total</span><span>{usd(subtotal + taxAmt)}</span></div>
            </div>
            <p className={s.docSmall}>Terms: Net 30. Thank you for your business.</p>
          </div>

          <div className={`${s.runRow} ${s.noPrint}`}>
            <button className={s.primary} onClick={() => window.print()}>Print or save as PDF</button>
            <span className={s.muted}>In the real version this goes into QuickBooks as a draft invoice, ready to review and send.</span>
          </div>
        </>
      )}
    </section>
  )
}

// ---------- 3. Teach it a new email ----------

function Teach({ known, learned, onLearned, onOpen, onDraft }: { known: number; learned: PriceRecord[]; onLearned: (e: SourceEmail, r: PriceRecord[]) => void; onOpen: (id: string) => void; onDraft: () => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [last, setLast] = useState<PriceRecord[] | null>(null)

  async function run() {
    if (busy || text.trim().length < 20) return
    setBusy(true)
    setError('')
    setLast(null)
    try {
      const res = await fetch('/api/panel-invoice/read-email', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(parsePasted(text)) })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) throw new Error(data.error || 'Could not read that email.')
      onLearned(data.email, data.records)
      setLast(data.records)
      setText('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <div className={s.card}>
        <h2 className={s.h2}>Paste an email with prices in it</h2>
        <p className={s.muted}>A vendor quote, a price change, an invoice you sent. It reads it the same way it read the other emails and adds the prices to the memory ({known} items so far). In the real version this happens on its own as email arrives.</p>
        <div className={s.examples}>
          <button className={s.example} onClick={() => setText(teachExample)}>
            <strong>Example: vendor email</strong>
            <span>A new part, and a price change on one you already buy.</span>
          </button>
        </div>
        <textarea className={s.textarea} rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder={'From: ...\nSubject: ...\n\nThe email text'} aria-label="Email to read" />
        <div className={s.runRow}>
          <button className={s.primary} onClick={run} disabled={busy || text.trim().length < 20}>{busy ? 'Reading…' : 'Read this email'}</button>
          {busy && <span className={s.muted}>Usually about 10 seconds.</span>}
        </div>
        {error && <p className={s.error}>{error}</p>}
        {last && (
          <div className={s.learnedBox}>
            {last.length ? (
              <>
                <strong>Found {last.length} price{last.length === 1 ? '' : 's'}, added to the memory:</strong>
                <ul className={s.history}>
                  {last.map((r) => (
                    <li key={r.id}>
                      <span className={`${s.side} ${r.side === 'paid' ? s.sidePaid : s.sideCharged}`}>{r.side === 'paid' ? 'Paid' : 'Charged'}</span>
                      <span className={s.hPrice}>{usd0(r.unitPrice)}</span>
                      <span className={s.hWho}>{r.name}{r.partNumber ? ` (${r.partNumber})` : ''} · {r.counterparty}</span>
                      <button className={s.link} onClick={() => onOpen(r.emailId)}>Open email</button>
                    </li>
                  ))}
                </ul>
                <button className={s.primary} onClick={onDraft}>Back to the invoice →</button>
              </>
            ) : (
              <strong>No prices in that one. Nothing was added.</strong>
            )}
          </div>
        )}
        {!!learned.length && !last && <p className={s.muted}>{learned.length} price{learned.length === 1 ? '' : 's'} taught so far in this visit.</p>}
      </div>
    </section>
  )
}

// ---------- email viewer ----------

function EmailView({ email, onClose }: { email: SourceEmail; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className={s.modalBack} onClick={onClose} role="presentation">
      <div className={s.modal} role="dialog" aria-modal="true" aria-label={email.subject} onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHead}>
          <div>
            <div className={s.mSubject}>{email.subject}</div>
            <div className={s.mMeta}>From {email.from}</div>
            <div className={s.mMeta}>To {email.to} · {day(email.date)}</div>
          </div>
          <button className={s.x} onClick={onClose} aria-label="Close">×</button>
        </div>
        <pre className={s.mBody}>{email.body}</pre>
        {email.attachments.map((a) => (
          <div key={a.name}>
            <div className={s.attach}>Attachment: {a.name}</div>
            <pre className={`${s.mBody} ${s.mAttach}`}>{a.text}</pre>
          </div>
        ))}
      </div>
    </div>
  )
}
