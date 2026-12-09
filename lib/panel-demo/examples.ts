// Ready-made inputs for the invoice helper demo, so it can be walked through without
// typing. All made up, like the rest of the sample shop.

export const draftExamples = [
  {
    label: 'Bayline PO (pasted)',
    hint: 'A repeat customer. Watch for parts that cost more than last time.',
    text: `BAYLINE CHEMICAL - PLANT 2
PURCHASE ORDER  PO-77431          Date: 12/04/2026
Vendor: Demo Panel Co.
Ship to: Bayline Chemical Plant 2, 900 Bayou Rd, Westlake LA - Gate 3

Line  Qty  Description
1     1    Control panel per drawing BC-P2-118, UL 508A, consisting of:
           - 72x48x20 NEMA 12 enclosure with back panel
           - (4) 30A 3-pole breakers, 600V
           - (2) PowerFlex 525 5HP 480V drives
           - Terminal blocks as required (approx. 80) with end clamps
           - Wire duct and DIN rail as required (est. 6 duct, 3 rail)
           - 12 AWG black MTW, 1 spool
2     1    Shop labor, est. 36 hours
3     1    Freight, crated, deliver to Plant 2

Requested by: Wade Guidry`,
  },
  {
    label: 'Quick note from the shop',
    hint: '"Same as last time" with two changes.',
    text: `Ben at Crescent wants another chiller pump VFD panel, same as the last one we built them. This time 3 green push buttons and 4 red pilot lights. Ship to Plaquemine like before.`,
  },
  {
    label: 'New customer',
    hint: 'No history with this customer, and one part they have never bought.',
    text: `New customer: Gulf South Water District in Sulphur. Small pump control panel: 30x24 enclosure with back panel, 2 contactors (25A), 2 green start buttons, 2 red run lights, 2 Hand-Off-Auto selector switches, about 30 terminal blocks with end clamps. 12 hours shop labor, UL label. They'll pick it up.`,
  },
]

export const teachExample = `From: Kyle Broussard <kbroussard@deltaelectric.example>
Subject: RE: selector switches

Dana,

The 22mm 3-position selector switch (800FP-SM32) is $52.00 each, we stock them. Also FYI the HDL36030 30A breakers went to $431.00 as of this week.

Kyle
Delta Electrical Supply`
