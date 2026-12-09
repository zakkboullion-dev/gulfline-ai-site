// Writes lib/panel-demo/emails.json: a made-up 18-month email history for a fictional
// industrial control-panel shop ("Demo Panel Co."), used by the invoice helper demo at
// /preview/panel-invoice. Every company, person, address and price here is invented;
// part numbers are real catalog numbers so the history reads like the real thing.
//
// The prices hang together on purpose: vendor quotes set what the shop pays, and the
// shop's quotes and invoices charge that cost times a markup (25% for Bayline's
// contract, 32% for everyone else), so the price memory has something true to find.
//
//   node scripts/panel-demo/make-emails.mjs

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const out = join(root, 'lib', 'panel-demo', 'emails.json')

const SHOP = 'office@demopanel.example'
const SHOP_SIG = 'Dana Fontenot\nOffice Manager, Demo Panel Co.\n1200 Industrial Pkwy, Lake Charles, LA 70601\n(337) 555-0142'

const P = {
  encl72: { pn: 'A-724820LP', desc: 'Hoffman enclosure 72x48x20, NEMA 12, single door' },
  bp72: { pn: 'A-72P48', desc: 'Hoffman back panel for 72x48 enclosure' },
  encl30: { pn: 'A-302408LP', desc: 'Hoffman enclosure 30x24x8, NEMA 12' },
  bp30: { pn: 'A-30P24', desc: 'Hoffman back panel for 30x24 enclosure' },
  br30: { pn: 'HDL36030', desc: 'Square D PowerPact H breaker, 30A 3P 600V' },
  br60: { pn: 'HDL36060', desc: 'Square D PowerPact H breaker, 60A 3P 600V' },
  br100: { pn: 'HDL36100', desc: 'Square D PowerPact H breaker, 100A 3P 600V' },
  main250: { pn: 'HJL36250', desc: 'Square D PowerPact H main breaker, 250A 3P 600V' },
  plc33: { pn: '1769-L33ER', desc: 'Allen-Bradley CompactLogix 5370 controller' },
  plc5069: { pn: '5069-L320ER', desc: 'Allen-Bradley CompactLogix 5380 controller' },
  iq16: { pn: '1769-IQ16', desc: 'Allen-Bradley 16-pt 24VDC input module' },
  ob16: { pn: '1769-OB16', desc: 'Allen-Bradley 16-pt 24VDC output module' },
  if4: { pn: '1769-IF4', desc: 'Allen-Bradley 4-ch analog input module' },
  pa4: { pn: '1769-PA4', desc: 'Allen-Bradley CompactLogix power supply' },
  hmi7: { pn: '2713P-T7WD1', desc: 'Allen-Bradley PanelView 5310 7in touch HMI' },
  vfd5: { pn: '25B-D010N114', desc: 'Allen-Bradley PowerFlex 525 drive, 5HP 480V' },
  vfd15: { pn: '25B-D024N114', desc: 'Allen-Bradley PowerFlex 525 drive, 15HP 480V' },
  psu: { pn: '2904601', desc: 'Phoenix Contact QUINT4 power supply 24VDC 10A' },
  tb: { pn: '3044102', desc: 'Phoenix Contact UT 4 terminal block, gray' },
  endc: { pn: '1201442', desc: 'Phoenix Contact E/UK end clamp' },
  duct: { pn: 'G2X3LG6', desc: 'Panduit wire duct 2x3 gray, 6 ft' },
  rail: { pn: 'NS35/7.5', desc: 'DIN rail 35mm, 2 m' },
  ctr: { pn: 'XTCE025C10', desc: 'Eaton contactor 25A, 120VAC coil' },
  pb: { pn: '800FP-F3', desc: 'Allen-Bradley 22mm push button, green' },
  pl: { pn: '800FP-P4PN3R', desc: 'Allen-Bradley 22mm pilot light, red 120V' },
  w14: { pn: 'MTW14-BK-500', desc: 'MTW 14 AWG wire, black, 500 ft spool' },
  w12: { pn: 'MTW12-BK-500', desc: 'MTW 12 AWG wire, black, 500 ft spool' },
  w14bl: { pn: 'MTW14-BL-500', desc: 'MTW 14 AWG wire, blue (DC), 500 ft spool' },
}

// What the shop pays, by date. The vendor emails below say these same numbers.
const COST = {
  encl72: [['2025-06-12', 3180], ['2026-03-10', 3340]],
  bp72: [['2025-06-12', 412], ['2026-03-10', 428]],
  encl30: [['2025-10-15', 486]],
  bp30: [['2025-10-15', 98]],
  br30: [['2025-06-12', 398], ['2026-03-10', 412]],
  br60: [['2025-06-12', 462]],
  br100: [['2026-03-10', 689]],
  main250: [['2025-06-12', 2450]],
  plc33: [['2025-06-18', 4350], ['2026-02-17', 4610]],
  plc5069: [['2026-02-17', 6180]],
  iq16: [['2025-06-18', 612], ['2026-02-17', 649]],
  ob16: [['2025-06-18', 540]],
  if4: [['2025-06-18', 1105]],
  pa4: [['2025-06-18', 680]],
  hmi7: [['2025-06-18', 2410], ['2026-05-06', 2290]],
  vfd5: [['2025-08-20', 1690], ['2026-02-17', 1795]],
  vfd15: [['2025-08-20', 3120], ['2026-09-30', 3295]],
  psu: [['2025-06-25', 386], ['2026-08-14', 402]],
  tb: [['2025-06-25', 1.38], ['2026-08-14', 1.44]],
  endc: [['2025-06-25', 0.92]],
  duct: [['2025-06-12', 24.6]],
  rail: [['2025-06-12', 11.2]],
  ctr: [['2025-10-15', 148]],
  pb: [['2025-10-15', 38]],
  pl: [['2025-10-15', 46]],
  w14: [['2025-07-02', 96], ['2026-06-22', 104]],
  w12: [['2025-07-02', 138], ['2026-06-22', 149]],
  w14bl: [['2025-07-02', 96]],
}

function costAt(id, date) {
  const hits = COST[id].filter(([d]) => d <= date)
  if (!hits.length) throw new Error(`no cost for ${id} by ${date}`)
  return hits[hits.length - 1][1]
}

const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const sell = (cost, m) => (cost * m >= 100 ? Math.round(cost * m) : Math.round(cost * m * 100) / 100)
const MARKUP = { Bayline: 1.25 }
const shortDate = (d) => { const [y, m, day] = d.split('-'); return `${m}/${day}/${y}` }

const emails = []
let n = 0
function add(e) {
  n += 1
  emails.push({ id: `e${String(n).padStart(2, '0')}`, attachments: [], ...e })
}

// ---------- vendor side: what the shop pays ----------

function vendorTable(date, ids, qtys) {
  const lines = ids.map((id, i) => {
    const c = costAt(id, date)
    const q = qtys?.[i] ?? 1
    return `${String(i + 1).padEnd(4)}${P[id].pn.padEnd(16)}${P[id].desc.padEnd(50)}${String(q).padStart(5)}  $${money(c).padStart(10)}`
  })
  return ['Line Part #          Description                                         Qty   Unit price', ...lines].join('\n')
}

add({
  date: '2025-06-12', from: 'Kyle Broussard <kbroussard@deltaelectric.example>', to: SHOP,
  subject: 'Quote Q-55821 - enclosure, breakers, duct',
  body: `Dana,\n\nPricing below as requested. Good for 30 days, stock items ship same day.\n\n${vendorTable('2025-06-12', ['encl72', 'bp72', 'br30', 'br60', 'main250', 'duct', 'rail'], [1, 1, 6, 2, 1, 12, 10])}\n\nFreight prepaid on orders over $1,500.\n\nKyle Broussard\nDelta Electrical Supply - Inside Sales`,
})
add({
  date: '2025-06-18', from: 'Mike Thibodeaux <mthibodeaux@southlandauto.example>', to: SHOP,
  subject: 'RE: CompactLogix + PanelView pricing',
  body: `Hi Dana,\n\nHere's the Rockwell pricing for the Pelican job. These are your net prices.\n\n${vendorTable('2025-06-18', ['plc33', 'iq16', 'ob16', 'if4', 'pa4', 'hmi7'], [1, 2, 1, 1, 1, 1])}\n\nLead time is about 2 weeks on the PanelView, the rest is on the shelf.\n\nThanks,\nMike\nSouthland Automation`,
})
add({
  date: '2025-06-25', from: 'orders@deltaelectric.example', to: SHOP,
  subject: 'Order Confirmation SO-88213',
  body: `Thank you for your order.\n\nSales Order: SO-88213\nCustomer PO: DP-0611\nShip via: Our truck\n\n${vendorTable('2025-06-25', ['psu', 'tb', 'endc'], [2, 400, 40])}\n\nThis is an automated message. Reply to reach your sales rep.`,
})
add({
  date: '2025-07-02', from: 'Tammy LeBlanc <tammy@coastalwire.example>', to: SHOP,
  subject: 'MTW spools',
  body: `Dana - 14 black and 14 blue are $96 a spool right now, 12 black is $138. All 500' spools of MTW. I can have 4 of each to you Thursday.\n\nTammy\nCoastal Wire & Cable`,
})
add({
  date: '2025-07-08', from: SHOP, to: 'Greg Hebert <ghebert@pelicanrefining.example>',
  subject: 'Quote Q-2025-031 - Lift station control panel',
  body: `Greg,\n\nAttached is our quote for the lift station control panel per your spec sheet. Let me know if you have questions.\n\n${SHOP_SIG}`,
  invoice: { kind: 'QUOTE', number: 'Q-2025-031', customer: 'Pelican Refining', billTo: 'Pelican Refining\nAttn: Greg Hebert\n4400 Refinery Rd, Sulphur, LA 70663', job: 'Lift station control panel',
    parts: [['plc33', 1], ['iq16', 2], ['ob16', 1], ['if4', 1], ['pa4', 1], ['hmi7', 1], ['encl72', 1], ['bp72', 1], ['br30', 2], ['psu', 1], ['tb', 120], ['endc', 12], ['duct', 6], ['rail', 4], ['w14', 2], ['w14bl', 1]],
    extra: [['Engineering and drawings', 16, 125, 'hr'], ['Shop labor - panel build', 52, 95, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Sulphur', 1, 450]] },
})
add({
  date: '2025-07-15', from: 'Wade Guidry <wguidry@baylinechem.example>', to: SHOP,
  subject: 'Site visit for the cooling tower panel',
  body: `Dana,\n\nCan Ray come out Tuesday at 9 to look at the cooling tower fan setup? Gate 3, ask for me. Need to get the drive panel on order this quarter.\n\nWade Guidry\nMaintenance Planner, Bayline Chemical - Plant 2`,
})
add({
  date: '2025-08-01', from: SHOP, to: 'ap@pelicanrefining.example',
  subject: 'Invoice INV-1038 from Demo Panel Co.',
  body: `Hello,\n\nPlease find invoice INV-1038 attached for the lift station control panel (your PO PR-18877). Terms Net 30.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1038', customer: 'Pelican Refining', po: 'PR-18877', billTo: 'Pelican Refining\nAccounts Payable\n4400 Refinery Rd, Sulphur, LA 70663', job: 'Lift station control panel',
    parts: [['plc33', 1], ['iq16', 2], ['ob16', 1], ['if4', 1], ['pa4', 1], ['hmi7', 1], ['encl72', 1], ['bp72', 1], ['br30', 2], ['psu', 1], ['tb', 120], ['endc', 12], ['duct', 6], ['rail', 4], ['w14', 2], ['w14bl', 1]],
    extra: [['Engineering and drawings', 16, 125, 'hr'], ['Shop labor - panel build', 52, 95, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Sulphur', 1, 450]] },
})
add({
  date: '2025-08-20', from: 'Mike Thibodeaux <mthibodeaux@southlandauto.example>', to: SHOP,
  subject: 'PowerFlex 525s',
  body: `Dana,\n\nPowerFlex 525s for the Bayline fans: 5HP (25B-D010N114) is $1,690 each, and if they go with the bigger fan the 15HP (25B-D024N114) is $3,120. 2-3 weeks either way.\n\nMike`,
})
add({
  date: '2025-09-19', from: SHOP, to: 'Wade Guidry <wguidry@baylinechem.example>',
  subject: 'Invoice INV-1042 - cooling tower VFD panel',
  body: `Wade,\n\nInvoice INV-1042 attached for the cooling tower VFD panel, PO-71820. Contract pricing applied.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1042', customer: 'Bayline Chemical', po: 'PO-71820', billTo: 'Bayline Chemical - Plant 2\nAttn: Accounts Payable\n900 Bayou Rd, Westlake, LA 70669', job: 'VFD panel, cooling tower fans',
    parts: [['encl72', 1], ['bp72', 1], ['br30', 3], ['br60', 1], ['vfd5', 3], ['duct', 8], ['rail', 4], ['tb', 60], ['endc', 8], ['w12', 1], ['w14', 1]],
    extra: [['Shop labor - panel build', 46, 95, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Westlake', 1, 450]] },
})
add({
  date: '2025-10-15', from: 'Kyle Broussard <kbroussard@deltaelectric.example>', to: SHOP,
  subject: 'Quote Q-56940 - small enclosure + controls',
  body: `Dana,\n\nFor the Marsh Point pump panel:\n\n${vendorTable('2025-10-15', ['encl30', 'bp30', 'ctr', 'pb', 'pl'], [1, 1, 2, 4, 2])}\n\nKyle`,
})
add({
  date: '2025-10-30', from: SHOP, to: 'Lisa Romero <lromero@marshpointwater.example>',
  subject: 'Invoice INV-1047 - pump alternator panel',
  body: `Lisa,\n\nInvoice INV-1047 attached for the pump alternator control panel (PO MP-2231). Picked up by your crew 10/28.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1047', customer: 'Marsh Point Water Treatment', po: 'MP-2231', billTo: 'Marsh Point Water Treatment\nAttn: Lisa Romero\n15 Levee St, Lake Charles, LA 70601', job: 'Pump alternator control panel',
    parts: [['encl30', 1], ['bp30', 1], ['ctr', 2], ['pb', 4], ['pl', 2], ['tb', 24], ['endc', 4], ['duct', 2], ['rail', 1], ['w14', 1]],
    extra: [['Shop labor - panel build', 14, 95, 'hr'], ['UL 508A label', 1, 45]] },
})
add({
  date: '2025-11-03', from: 'dispatch@redfishfreight.example', to: SHOP,
  subject: 'LTL quote - crated panel',
  body: `Quote #RF-30318\nOrigin: Lake Charles, LA 70601\nDestination: Baton Rouge, LA area\nOne crated control panel, approx 650 lb, 80x56x30\nRate: $385.00 per crate, liftgate included\nValid 60 days.\n\nRedfish Freight Lines`,
})
add({
  date: '2025-12-05', from: SHOP, to: 'Ben Arceneaux <barceneaux@crescentpoly.example>',
  subject: 'Invoice INV-1051 - extruder line PLC panel',
  body: `Ben,\n\nInvoice INV-1051 for the extruder line PLC panel is attached (PO 4500128876).\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1051', customer: 'Crescent Polymers', po: '4500128876', billTo: 'Crescent Polymers LLC\nAttn: Ben Arceneaux\n2100 Plant Rd, Plaquemine, LA 70764', job: 'Extruder line PLC panel',
    parts: [['plc33', 1], ['iq16', 2], ['ob16', 2], ['if4', 1], ['pa4', 1], ['hmi7', 1], ['encl72', 1], ['bp72', 1], ['br30', 2], ['psu', 1], ['tb', 160], ['endc', 16], ['duct', 8], ['rail', 4], ['w14', 2], ['w14bl', 1]],
    extra: [['Engineering and drawings', 12, 125, 'hr'], ['Shop labor - panel build', 58, 95, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Plaquemine', 1, 450]] },
})
add({
  date: '2026-01-08', from: 'Southland Automation <news@southlandauto.example>', to: SHOP,
  subject: 'Notice: Rockwell Automation price adjustment',
  body: `Valued customer,\n\nRockwell Automation has announced a list price adjustment averaging 6% across most product families, effective February 1, 2026. Orders placed before that date will be honored at current pricing. Your Southland rep can confirm pricing on specific part numbers.\n\nSouthland Automation`,
})
add({
  date: '2026-01-20', from: SHOP, to: 'Customers <customers@demopanel.example>',
  subject: 'Demo Panel Co. rate update',
  body: `Good afternoon,\n\nThank you for another good year. Starting February 1, 2026 our shop labor rate will be $105.00/hr and engineering/drawings $135.00/hr. Material pricing is unchanged and still quoted per job. Existing quotes will be honored.\n\nRay Fontenot\nOwner, Demo Panel Co.`,
})
add({
  date: '2026-02-03', from: 'Ray Fontenot <ray@demopanel.example>', to: SHOP,
  subject: 'Inventory Friday',
  body: `Dana - shop is closed Friday for inventory. Let Bayline know their drives will ship Monday instead.\n\nRay`,
})
add({
  date: '2026-02-17', from: 'Mike Thibodeaux <mthibodeaux@southlandauto.example>', to: SHOP,
  subject: 'Updated Rockwell pricing (after increase)',
  body: `Dana,\n\nNew numbers after the Feb 1 increase, for the items you usually buy:\n\n${vendorTable('2026-02-17', ['vfd5', 'plc33', 'plc5069', 'iq16'], [1, 1, 1, 1])}\n\nThe 5380 (5069-L320ER) is what I'd steer Pelican toward for the tank farm job.\n\nMike`,
})
add({
  date: '2026-03-02', from: SHOP, to: 'Wade Guidry <wguidry@baylinechem.example>',
  subject: 'Invoice INV-1058 - two added fan drives',
  body: `Wade,\n\nInvoice INV-1058 attached for adding the two fan drives to the existing panel (PO-73004).\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1058', customer: 'Bayline Chemical', po: 'PO-73004', billTo: 'Bayline Chemical - Plant 2\nAttn: Accounts Payable\n900 Bayou Rd, Westlake, LA 70669', job: 'Add two fan drives to existing panel',
    parts: [['vfd5', 2], ['w12', 1]],
    extra: [['Shop labor - field retrofit', 22, 105, 'hr']] },
})
add({
  date: '2026-03-10', from: 'Kyle Broussard <kbroussard@deltaelectric.example>', to: SHOP,
  subject: 'Quote Q-58102',
  body: `Dana, heads up that Square D and Hoffman both went up this month. Current pricing:\n\n${vendorTable('2026-03-10', ['br30', 'br100', 'encl72', 'bp72'], [4, 2, 1, 1])}\n\nKyle`,
})
add({
  date: '2026-04-02', from: 'Greg Hebert <ghebert@pelicanrefining.example>', to: SHOP,
  subject: 'MSA renewal - labor rate',
  body: `Dana,\n\nConfirming what Ray and I agreed for the MSA renewal: shop labor at $98.00/hr through December 2027. Engineering stays at your standard rate. Please reference MSA-2026-PR on invoices.\n\nGreg Hebert\nProcurement, Pelican Refining`,
})
add({
  date: '2026-04-14', from: SHOP, to: 'ap@pelicanrefining.example',
  subject: 'Invoice INV-1063 from Demo Panel Co.',
  body: `Hello,\n\nInvoice INV-1063 attached for the tank farm PLC panel, PO PR-20931, MSA-2026-PR.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1063', customer: 'Pelican Refining', po: 'PR-20931', billTo: 'Pelican Refining\nAccounts Payable\n4400 Refinery Rd, Sulphur, LA 70663', job: 'Tank farm PLC panel',
    parts: [['plc5069', 1], ['iq16', 2], ['ob16', 1], ['hmi7', 1], ['encl72', 1], ['bp72', 1], ['br30', 2], ['psu', 1], ['tb', 140], ['endc', 14], ['duct', 8], ['rail', 4], ['w14', 2], ['w14bl', 1]],
    extra: [['Engineering and drawings', 20, 135, 'hr'], ['Shop labor - panel build (MSA rate)', 44, 98, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Sulphur', 1, 450]] },
})
add({
  date: '2026-05-06', from: 'Ray Fontenot <ray@demopanel.example>', to: SHOP,
  subject: 'FW: PanelView',
  body: `Dana - see below. Use 2290 on the PanelViews from now on.\n\n---------- Forwarded message ----------\nFrom: Mike Thibodeaux <mthibodeaux@southlandauto.example>\nSubject: PanelView\n\nRay, good talking today. If you take 3 at a time I can do the PanelView 5310 7" (2713P-T7WD1) at $2,290 each instead of $2,410.\n\nMike`,
})
add({
  date: '2026-05-20', from: 'Lisa Romero <lromero@marshpointwater.example>', to: SHOP,
  subject: 'Thanks',
  body: `Dana, the alternator panel has been running great since startup. We'll have more work for you this summer.\n\nLisa`,
})
add({
  date: '2026-06-10', from: SHOP, to: 'Lisa Romero <lromero@marshpointwater.example>',
  subject: 'Invoice INV-1070 - lift station 3 breakers',
  body: `Lisa,\n\nInvoice INV-1070 attached for the breaker replacement at lift station 3.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1070', customer: 'Marsh Point Water Treatment', po: 'MP-2410', billTo: 'Marsh Point Water Treatment\nAttn: Lisa Romero\n15 Levee St, Lake Charles, LA 70601', job: 'Replace tripped breakers, lift station 3',
    parts: [['br30', 2]],
    extra: [['Service labor', 6, 105, 'hr'], ['Trip charge', 1, 150]] },
})
add({
  date: '2026-06-22', from: 'Tammy LeBlanc <tammy@coastalwire.example>', to: SHOP,
  subject: 'Copper went up again',
  body: `Hey Dana, copper's up so MTW is too: 14 black is $104 a spool now and 12 black is $149. Sorry!\n\nTammy`,
})
add({
  date: '2026-07-28', from: SHOP, to: 'Ben Arceneaux <barceneaux@crescentpoly.example>',
  subject: 'Quote Q-2026-044 - chiller pump VFD panel',
  body: `Ben,\n\nQuote attached for the chiller pump VFD panel. Pricing held 60 days.\n\n${SHOP_SIG}`,
  invoice: { kind: 'QUOTE', number: 'Q-2026-044', customer: 'Crescent Polymers', billTo: 'Crescent Polymers LLC\nAttn: Ben Arceneaux\n2100 Plant Rd, Plaquemine, LA 70764', job: 'Chiller pump VFD panel (15HP)',
    parts: [['vfd15', 1], ['encl72', 1], ['bp72', 1], ['br60', 1], ['ctr', 1], ['pb', 2], ['pl', 2], ['tb', 40], ['endc', 6], ['duct', 4], ['rail', 2], ['w12', 1], ['w14', 1]],
    extra: [['Engineering and drawings', 6, 135, 'hr'], ['Shop labor - panel build', 30, 105, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Plaquemine', 1, 475]] },
})
add({
  date: '2026-08-01', from: 'Southland Automation <events@southlandauto.example>', to: SHOP,
  subject: 'Free webinar: EtherNet/IP basics for panel builders',
  body: `Join us Thursday at 11am for a free one-hour webinar on EtherNet/IP network design for control panels. Lunch provided for in-person attendees at our Lafayette branch.\n\nSouthland Automation`,
})
add({
  date: '2026-08-14', from: 'Kyle Broussard <kbroussard@deltaelectric.example>', to: SHOP,
  subject: 'RE: power supplies + terminals',
  body: `Dana,\n\nQUINT4 24V 10A (2904601) is $402.00 now and the UT 4 gray terminals (3044102) are $1.44 each. Both in stock.\n\nKyle`,
})
add({
  date: '2026-09-15', from: SHOP, to: 'Wade Guidry <wguidry@baylinechem.example>',
  subject: 'Invoice INV-1081 - Plant 2 main distribution panel',
  body: `Wade,\n\nInvoice INV-1081 attached for the main distribution panel, PO-75112. Contract pricing applied.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1081', customer: 'Bayline Chemical', po: 'PO-75112', billTo: 'Bayline Chemical - Plant 2\nAttn: Accounts Payable\n900 Bayou Rd, Westlake, LA 70669', job: 'Main distribution panel, Plant 2',
    parts: [['encl72', 1], ['bp72', 1], ['main250', 1], ['br100', 2], ['br60', 3], ['duct', 6], ['rail', 3]],
    extra: [['Shop labor - panel build', 40, 105, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Westlake', 1, 475]] },
})
add({
  date: '2026-09-30', from: 'Mike Thibodeaux <mthibodeaux@southlandauto.example>', to: SHOP,
  subject: '15HP 525',
  body: `Dana - the 15HP PowerFlex 525 (25B-D024N114) is $3,295 now. The Crescent drive is on the truck.\n\nMike`,
})
add({
  date: '2026-10-08', from: SHOP, to: 'Ben Arceneaux <barceneaux@crescentpoly.example>',
  subject: 'Invoice INV-1086 - chiller pump VFD panel',
  body: `Ben,\n\nInvoice INV-1086 attached for the chiller pump VFD panel (PO 4500131902), billed at the Q-2026-044 quoted prices.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1086', customer: 'Crescent Polymers', po: '4500131902', billTo: 'Crescent Polymers LLC\nAttn: Ben Arceneaux\n2100 Plant Rd, Plaquemine, LA 70764', job: 'Chiller pump VFD panel (15HP)', priceDate: '2026-07-28',
    parts: [['vfd15', 1], ['encl72', 1], ['bp72', 1], ['br60', 1], ['ctr', 1], ['pb', 2], ['pl', 2], ['tb', 40], ['endc', 6], ['duct', 4], ['rail', 2], ['w12', 1], ['w14', 1]],
    extra: [['Engineering and drawings', 6, 135, 'hr'], ['Shop labor - panel build', 30, 105, 'hr'], ['UL 508A label', 1, 45], ['Freight - crated, to Plaquemine', 1, 475]] },
})
add({
  date: '2026-10-21', from: 'dispatch@redfishfreight.example', to: SHOP,
  subject: 'Updated LTL rates',
  body: `Quote #RF-33870\nCrated control panel, Lake Charles origin:\n- Baton Rouge / Plaquemine area: $410.00 per crate\n- Local (Lake Charles, Sulphur, Westlake): $295.00 per crate\nLiftgate included. Valid through 3/31/2027.\n\nRedfish Freight Lines`,
})
add({
  date: '2026-11-12', from: SHOP, to: 'ap@pelicanrefining.example',
  subject: 'Invoice INV-1090 from Demo Panel Co.',
  body: `Hello,\n\nInvoice INV-1090 attached for spare parts, PO PR-22410, MSA-2026-PR.\n\n${SHOP_SIG}`,
  invoice: { kind: 'INVOICE', number: 'INV-1090', customer: 'Pelican Refining', po: 'PR-22410', billTo: 'Pelican Refining\nAccounts Payable\n4400 Refinery Rd, Sulphur, LA 70663', job: 'Spare parts',
    parts: [['hmi7', 1], ['vfd5', 1], ['psu', 2], ['tb', 50]],
    extra: [['Freight - local delivery', 1, 340]] },
})

// ---------- render the shop's quotes and invoices as their PDF attachment text ----------

for (const e of emails) {
  const inv = e.invoice
  if (!inv) continue
  delete e.invoice
  const m = MARKUP[inv.customer.split(' ')[0]] ?? 1.32
  const priceDate = inv.priceDate ?? e.date
  const rows = []
  for (const [id, qty] of inv.parts) {
    const rate = sell(costAt(id, priceDate), m)
    rows.push([`${P[id].desc} (${P[id].pn})`, qty, rate])
  }
  for (const [label, qty, rate, unit] of inv.extra) rows.push([label + (unit ? ` (${unit})` : ''), qty, rate])
  let subtotal = 0
  const lines = rows.map(([d, q, r]) => {
    const amt = Math.round(q * r * 100) / 100
    subtotal += amt
    return `${d.slice(0, 62).padEnd(64)}${String(q).padStart(5)}  ${money(r).padStart(10)}  ${money(amt).padStart(11)}`
  })
  subtotal = Math.round(subtotal * 100) / 100
  const text = [
    `DEMO PANEL CO.                                              ${inv.kind} ${inv.number}`,
    `1200 Industrial Pkwy, Lake Charles, LA 70601                Date: ${shortDate(e.date)}`,
    `(337) 555-0142  office@demopanel.example                    ${inv.po ? `Customer PO: ${inv.po}` : inv.kind === 'QUOTE' ? 'Valid 60 days' : ''}`,
    '',
    'BILL TO:',
    inv.billTo,
    '',
    `Job: ${inv.job}`,
    '',
    `${'Description'.padEnd(64)}${'Qty'.padStart(5)}  ${'Rate'.padStart(10)}  ${'Amount'.padStart(11)}`,
    ...lines,
    '',
    `${'Subtotal'.padStart(83)}  ${money(subtotal).padStart(11)}`,
    `${'Sales tax (resale/exempt cert on file)'.padStart(83)}  ${money(0).padStart(11)}`,
    `${'TOTAL'.padStart(83)}  $${money(subtotal).padStart(10)}`,
    '',
    inv.kind === 'INVOICE' ? 'Terms: Net 30. Thank you for your business.' : 'Pricing valid 60 days. Lead time 4-6 weeks after approval.',
  ].join('\n')
  e.attachments.push({ name: `${inv.number}.pdf`, text })
}

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify({ shop: 'Demo Panel Co.', note: 'Made-up sample data. Every company, person and price is invented.', emails }, null, 2))
console.log(`wrote ${emails.length} emails to ${out}`)
