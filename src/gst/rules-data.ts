/**
 * The dated compliance & GST rule library. The Rules agent may answer ONLY from these entries.
 * Each entry states its legal source and the date from which it applies.
 */
const TIC = "https://taxinformation.cbic.gov.in/";
const GSTN = "https://www.gst.gov.in/newsandupdates";
const EWB = "https://docs.ewaybillgst.gov.in/";

export type RuleDomain = "tax_accounting" | "regulatory_licensing";
export type RuleSeed = { code: string; title: string; body: string; sourceName: string; sourceUrl: string; effectiveFrom: string; effectiveTo?: string };

const REGULATORY_PREFIXES = ["FSSAI-", "SHOPS-", "TRADE-", "UDYAM-", "PF-", "WAGES-", "IEC-"];
export function ruleDomain(code: string): RuleDomain {
  return REGULATORY_PREFIXES.some((p) => code.startsWith(p)) ? "regulatory_licensing" : "tax_accounting";
}

export const RULES: RuleSeed[] = [
  {
    code: "ITC-CONDITIONS", title: "When you can take tax credit (input tax credit)",
    body: "A registered buyer can take credit of GST paid on purchases used for business only if all of these are true: (a) the buyer has the tax invoice or debit note; (b) the supplier has reported that invoice in their GSTR-1 and it appears in the buyer's GSTR-2B; (c) the goods or services have been received; (d) the supplier has actually paid the tax to the government (by filing GSTR-3B); and (e) the buyer has filed their own return.",
    sourceName: "CGST Act 2017, Section 16(2) (clause (aa) from 1 Jan 2022)", sourceUrl: TIC, effectiveFrom: "2022-01-01",
  },
  {
    code: "ITC-2B-ONLY", title: "Credit only for bills that appear in GSTR-2B",
    body: "Tax credit can be claimed only for invoices and debit notes that the supplier has filed and that appear in the buyer's auto-generated GSTR-2B for the period. A bill that is not in GSTR-2B cannot be claimed in that month, even if the buyer has paid for it. It can be claimed later in the month it appears, within the time limit.",
    sourceName: "CGST Rules 2017, Rule 36(4) (as amended w.e.f. 1 Jan 2022)", sourceUrl: TIC, effectiveFrom: "2022-01-01",
  },
  {
    code: "ITC-TIME-LIMIT", title: "Last date to claim tax credit",
    body: "Tax credit on an invoice must be claimed by 30 November after the end of the financial year to which the invoice belongs, or the date of filing the annual return, whichever is earlier. Example: for a bill dated anywhere from April 2025 to March 2026, the last date is 30 November 2026. After that the credit is lost.",
    sourceName: "CGST Act 2017, Section 16(4) (amended by Finance Act 2022, w.e.f. 1 Oct 2022)", sourceUrl: TIC, effectiveFrom: "2022-10-01",
  },
  {
    code: "ITC-180-DAYS", title: "Pay your supplier within 180 days",
    body: "If the buyer does not pay the supplier the bill value and tax within 180 days from the invoice date, the tax credit taken on the unpaid part must be added back (reversed) in the return for the month after the 180 days end, with interest under Section 50(3) if the credit was used. It can be taken again once the payment is made.",
    sourceName: "CGST Act 2017, Section 16(2) second proviso; CGST Rules 2017, Rule 37 (as amended w.e.f. 1 Oct 2022); Section 50(3)", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "ITC-SUPPLIER-NOT-PAID", title: "Supplier did not file GSTR-3B",
    body: "If a supplier has reported an invoice in GSTR-1 but has not filed GSTR-3B (and paid the tax) for that period by 30 September of the next financial year, the buyer must reverse the credit taken on that invoice by 30 November. The credit can be taken again after the supplier files and pays.",
    sourceName: "CGST Rules 2017, Rule 37A (w.e.f. 1 Oct 2022)", sourceUrl: TIC, effectiveFrom: "2022-10-01",
  },
  {
    code: "IMS", title: "Accept or reject supplier bills on the portal (IMS)",
    body: "The Invoice Management System (IMS) on the GST portal shows the buyer every invoice, debit note and credit note their suppliers report. For each one the buyer can Accept, Reject or keep it Pending. GSTR-2B for a month is made on the 14th of the next month; any record with no action by then is treated as accepted (deemed accepted), even a wrong one. The buyer can still change an action after the 14th, until GSTR-3B is filed, and then have GSTR-2B made again. Rejected records give no tax credit; Pending ones are carried forward. Accepting a record does not by itself make the credit eligible (for example, blocked credit under Section 17(5) stays blocked).",
    sourceName: "GSTN advisories on the Invoice Management System (from 1 Oct 2024; GSTR-2B on the 14th, recompute after action)", sourceUrl: GSTN, effectiveFrom: "2024-10-01",
  },
  {
    code: "BLOCKED-CREDIT", title: "Purchases that never give tax credit",
    body: "No tax credit is allowed on: motor vehicles for carrying people with up to 13 seats (with some business exceptions); food and drinks, outdoor catering, beauty treatment, health services (unless required by law or used to supply the same service); club or gym memberships; travel benefits for employees on holiday; works contracts or goods/services for building immovable property (except plant and machinery); goods lost, stolen, destroyed, written off or given as free samples or gifts; and anything for personal use.",
    sourceName: "CGST Act 2017, Section 17(5)", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "CREDIT-ORDER", title: "Order in which tax credit is used",
    body: "IGST credit must be used first, against IGST, and then against CGST and SGST in any order. CGST credit can pay CGST and then IGST, but never SGST. SGST credit can pay SGST and then IGST, but never CGST. Only the IGST credit must be fully used before CGST or SGST credit is used.",
    sourceName: "CGST Act 2017, Sections 49(5) and 49A; CGST Rules, Rule 88A (w.e.f. 29 Mar 2019)", sourceUrl: TIC, effectiveFrom: "2019-03-29",
  },
  {
    code: "IGST-OR-CGST", title: "CGST+SGST or IGST?",
    body: "When the supplier and the place of supply are in the same State, the bill must charge CGST and SGST (half each). When they are in different States, the bill must charge IGST. If the wrong type of tax is charged, the supplier must pay the correct tax and claim a refund of the wrong one; the buyer should ask for a corrected invoice before taking credit.",
    sourceName: "IGST Act 2017, Sections 7 and 8; CGST Act Section 77", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "INVOICE-CONTENTS", title: "What a GST bill (tax invoice) must show",
    body: "A tax invoice must show: supplier's name, address and GSTIN; a unique serial number of up to 16 characters for the financial year; date; buyer's name, address and GSTIN (if registered); HSN code of goods or SAC of services; description; quantity and unit; total and taxable value; GST rate and amount of tax (CGST, SGST or IGST); place of supply with State name if inter-State; and the signature of the supplier.",
    sourceName: "CGST Act Section 31; CGST Rules, Rule 46", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "HSN-DIGITS", title: "How many HSN digits on a bill",
    body: "Businesses with turnover up to ₹5 crore in the previous year must show at least 4-digit HSN codes on bills to registered buyers (B2B). Businesses above ₹5 crore must show 6-digit HSN codes on all bills.",
    sourceName: "Notification 78/2020-Central Tax (w.e.f. 1 Apr 2021)", sourceUrl: TIC, effectiveFrom: "2021-04-01",
  },
  {
    code: "GST-RATES-2025", title: "GST rates after September 2025",
    body: "From 22 September 2025 most goods and services moved to two main GST rates: 5% and 18%. A special 40% rate applies to a short list of luxury and sin goods. The old 12% and 28% rates were removed for most items. Bills dated before 22 September 2025 use the old rates. Check the rate schedule for an item's exact HSN before billing.",
    sourceName: "Notification 9/2025-Central Tax (Rate), 17 Sep 2025 (w.e.f. 22 Sep 2025)", sourceUrl: "https://cbic-gst.gov.in/gst-goods-services-rates.html", effectiveFrom: "2025-09-22",
  },
  {
    code: "EWB-NEED", title: "When you need an e-way bill",
    body: "An e-way bill must be made before goods move when the value of the consignment (including tax) is more than ₹50,000. The supplier, buyer or transporter can make it. Part A has bill details; Part B has the vehicle number. Part B is not needed when goods move up to 50 km within the same State from the business to the transporter, or from the transporter to the buyer.",
    sourceName: "CGST Rules 2017, Rule 138 (Part B limit 50 km w.e.f. 1 Jan 2021)", sourceUrl: EWB, effectiveFrom: "2021-01-01",
  },
  {
    code: "EWB-VALIDITY", title: "How long an e-way bill is valid",
    body: "For normal goods, an e-way bill is valid for 1 day for up to 200 km, and 1 more day for every further 200 km or part of it. For over-dimensional cargo it is 1 day for every 20 km or part of it. Validity is counted from when Part B (the vehicle number) is first entered, not from when Part A is made. A 'day' ends at midnight of the next day. Example: Part B entered at 10 am on 1 December for 150 km — valid till midnight of 2 December. If goods can't reach in time, the validity can be extended within 8 hours before or 8 hours after it ends.",
    sourceName: "CGST Rules 2017, Rule 138(10) and its provisos (w.e.f. 1 Jan 2021)", sourceUrl: EWB, effectiveFrom: "2021-01-01",
  },
  {
    code: "EWB-PENALTY", title: "Goods caught without a valid e-way bill",
    body: "If goods are moving without a valid e-way bill, officers can stop and hold the goods and the vehicle (Section 129). To release them: if the owner comes forward, the penalty is 200% of the tax payable on the goods (for exempt goods, 2% of the value or ₹25,000, whichever is less). If no owner comes forward, the penalty is the higher of 50% of the value of the goods or 200% of the tax payable (for exempt goods, 5% of the value or ₹25,000, whichever is less).",
    sourceName: "CGST Act 2017, Section 129(1) (as amended w.e.f. 1 Jan 2022)", sourceUrl: TIC, effectiveFrom: "2022-01-01",
  },
  {
    code: "DUE-GSTR1", title: "GSTR-1 due date",
    body: "Monthly filers must file GSTR-1 (details of all sales) by the 11th of the next month. Example: November sales are due by 11 December.",
    sourceName: "CGST Rules 2017, Rule 59", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "DUE-GSTR3B", title: "GSTR-3B due date and late fee",
    body: "Monthly filers must file GSTR-3B (summary and tax payment) by the 20th of the next month. Late fee is ₹50 per day (₹20 per day for a nil return), split equally between CGST and SGST, subject to caps that depend on turnover. Tax paid late also attracts interest.",
    sourceName: "CGST Rules Rule 61; CGST Act Section 47; Notification 19/2021-Central Tax", sourceUrl: TIC, effectiveFrom: "2021-06-01",
  },
  {
    code: "INTEREST", title: "Interest on late tax and wrong credit",
    body: "Tax paid late attracts interest of 18% per year on the part paid in cash, from the day after the due date to the date of payment (Section 50(1)). Interest on tax credit wrongly taken applies only if that credit was taken AND used to pay tax, at 18% per year, from the date it was used (Section 50(3)).",
    sourceName: "CGST Act 2017, Section 50(1) and 50(3) (Section 50(3) as substituted by Finance Act 2022, w.e.f. 1 Jul 2017)", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "REG-THRESHOLD", title: "Who must register for GST",
    body: "A business supplying only goods must register when its yearly turnover crosses ₹40 lakh (₹20 lakh in some special category States). A business supplying services must register above ₹20 lakh (₹10 lakh in special category States). Some businesses, such as those selling across States or through e-commerce operators, must register regardless of turnover.",
    sourceName: "CGST Act Sections 22 and 24; Notification 10/2019-Central Tax", sourceUrl: TIC, effectiveFrom: "2019-04-01",
  },
  {
    code: "COMPOSITION", title: "Composition scheme in short",
    body: "Small businesses with yearly turnover up to ₹1.5 crore (₹75 lakh in special category States) can opt for the composition scheme and pay tax at a low fixed rate. They cannot collect GST from customers, cannot claim tax credit, and issue a 'bill of supply' instead of a tax invoice. They pay quarterly (CMP-08) and file one yearly return (GSTR-4).",
    sourceName: "CGST Act 2017, Section 10", sourceUrl: TIC, effectiveFrom: "2019-04-01",
  },
  {
    code: "E-INVOICE", title: "Who must make e-invoices",
    body: "Businesses with aggregate turnover above ₹5 crore in any year since 2017-18 must generate e-invoices (with an IRN from the Invoice Registration Portal) for bills to registered businesses.",
    sourceName: "Notification 17/2022-Central Tax (w.e.f. 1 Aug 2022)", sourceUrl: TIC, effectiveFrom: "2022-08-01",
  },
  {
    code: "CREDIT-NOTE", title: "Credit notes for returns and discounts",
    body: "When goods are returned or the price is reduced after the bill, the supplier issues a credit note. It must be issued by 30 November after the end of the financial year of the original bill. The supplier's tax goes down and the buyer must reduce their tax credit by the same amount.",
    sourceName: "CGST Act 2017, Section 34", sourceUrl: TIC, effectiveFrom: "2022-10-01",
  },
  {
    code: "IMS-CREDIT-NOTE", title: "Supplier credit notes in IMS: one-period Pending limit and credit reversal",
    body: "From the October 2025 tax period, a credit note from a supplier can be kept Pending in IMS for only one tax period; after that it is treated as accepted. When accepting a credit note, the buyer declares how much tax credit they reverse: all of it, part of it (only up to the credit they actually claimed), or none if they never claimed it. The supplier can reduce their tax only to the extent the buyer has reversed the credit, so rejecting a credit note keeps the supplier's tax liability as it was.",
    sourceName: "CGST Act 2017, Section 34(2) proviso (commenced by Notification No. 16/2025-Central Tax dated 17 Sep 2025, w.e.f. 1 Oct 2025); GSTN Advisory dated 17 Oct 2025 on IMS credit notes",
    sourceUrl: GSTN, effectiveFrom: "2025-10-01",
  },
  {
    code: "NOTICE-ASMT10", title: "Scrutiny notice (ASMT-10)",
    body: "An ASMT-10 notice means the officer found differences while checking your returns. You must reply in form ASMT-11 within 30 days (or the time given in the notice), either accepting and paying the difference with interest, or explaining why your return is correct. If you don't reply, the officer can start a demand under Section 73 or 74.",
    sourceName: "CGST Act Section 61; CGST Rules, Rule 99", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "NOTICE-DRC01B", title: "Sales mismatch notice (DRC-01B)",
    body: "A DRC-01B intimation is sent when the tax on sales in your GSTR-1 is more than the tax you paid in GSTR-3B. Within 7 days you must either pay the difference (in DRC-03) or explain the difference in Part B of DRC-01B on the portal. Until you reply, you may not be able to file the next GSTR-1.",
    sourceName: "CGST Rules 2017, Rule 88C (w.e.f. Dec 2022)", sourceUrl: TIC, effectiveFrom: "2022-12-26",
  },
  {
    code: "NOTICE-DRC01C", title: "Tax credit mismatch notice (DRC-01C)",
    body: "A DRC-01C intimation is sent when the tax credit you claimed in GSTR-3B is more than the credit shown in your GSTR-2B beyond a set limit. Within 7 days you must either pay back the extra credit with interest (in DRC-03) or explain the difference in Part B of DRC-01C. Until you reply, you may not be able to file the next GSTR-1.",
    sourceName: "CGST Rules 2017, Rule 88D (w.e.f. Aug 2023)", sourceUrl: TIC, effectiveFrom: "2023-08-04",
  },
  {
    code: "NOTICE-DRC01", title: "Show cause notice summary (DRC-01)",
    body: "DRC-01 is the summary of a show cause notice demanding tax that was not paid, short paid or wrongly refunded, or credit wrongly taken. Under Section 73 (no fraud) you can pay the tax with interest before the order to avoid most penalty. You must reply (DRC-06) within the time given in the notice, usually 30 days. Get your accountant to check it quickly.",
    sourceName: "CGST Act Sections 73 and 74; CGST Rules Rule 142", sourceUrl: TIC, effectiveFrom: "2017-07-01",
  },
  {
    code: "GSTR1-BLOCK", title: "When the portal blocks your GSTR-1 (Rule 59(6))",
    body: "You cannot file GSTR-1 (or IFF) if: (a) you are a monthly filer and have not filed GSTR-3B for the previous month; (b) you got a DRC-01B intimation (sales tax in GSTR-1 more than in GSTR-3B) and have not paid the difference or explained it within the time allowed; or (c) you got a DRC-01C intimation (credit in GSTR-3B more than in GSTR-2B) and have not paid back or explained it within the time allowed.",
    sourceName: "CGST Rules 2017, Rule 59(6) (clause (e) for Rule 88C w.e.f. 26 Dec 2022; clause (f) for Rule 88D w.e.f. Aug 2023)", sourceUrl: TIC, effectiveFrom: "2023-08-04",
  },
  {
    code: "EWB-CLERICAL", title: "Small typing mistakes on an e-way bill",
    body: "Goods should not be held under Section 129 for a minor mistake in the e-way bill when the rest is correct, for example: a spelling mistake in a name; an address error when the GSTIN is right; one or two wrong digits of the PIN code or of the document number; HSN wrong only at the 4-digit level (with the rate right); or one or two wrong characters in the vehicle number. For such a slip, a penalty of ₹500 under CGST and ₹500 under SGST (₹1,000 in all) may be charged under Section 125.",
    sourceName: "CBIC Circular No. 64/38/2018-GST dated 14 Sep 2018", sourceUrl: TIC, effectiveFrom: "2018-09-14",
  },
  {
    code: "GSTR3B-LOCK", title: "GSTR-3B sales tax is locked to GSTR-1 (from July 2025)",
    body: "From the July 2025 tax period, the tax on sales that GSTR-3B fills in automatically from GSTR-1, GSTR-1A or IFF cannot be edited in GSTR-3B. If a sale was reported wrongly in GSTR-1, correct it by filing GSTR-1A before you file GSTR-3B for that month. After GSTR-3B is filed, the correction goes in a later month's GSTR-1.",
    sourceName: "GSTN advisory dated 7 Jun 2025 on hard-locking of auto-populated liability in GSTR-3B (from the July 2025 return period)", sourceUrl: GSTN, effectiveFrom: "2025-07-01",
  },
  {
    code: "EWB-TIME-LIMITS", title: "E-way bill time limits: 180-day documents and 360-day extensions",
    body: "From 1 January 2025: (1) an e-way bill can be made only for a bill, invoice or delivery challan dated within the last 180 days — older documents are refused; (2) the validity of an e-way bill can be extended only up to 360 days from the date it was first made.",
    sourceName: "GSTN advisory on e-way bill and e-invoice system updates (Dec 2024), effective 1 Jan 2025", sourceUrl: EWB, effectiveFrom: "2025-01-01",
  },
  {
    code: "QRMP", title: "Quarterly returns with monthly payment (QRMP)",
    body: "A business with turnover up to ₹5 crore can choose QRMP: GSTR-1 and GSTR-3B are filed every quarter instead of every month. In the first two months of a quarter, tax is paid by challan PMT-06 by the 25th of the next month, and B2B sales can optionally be reported in IFF by the 13th so buyers get credit sooner. After the quarter, GSTR-1 is due by the 13th and GSTR-3B by the 22nd or 24th of the next month depending on the State (22nd for Karnataka, Maharashtra, Tamil Nadu and others; 24th for Delhi, Uttar Pradesh and others). For IMS, GSTR-2B for a quarterly filer is made after the quarter.",
    sourceName: "Notification 84/2020-CT (eligibility), 85/2020-CT (QRMP, PMT-06, IFF), 82/2020-CT (GSTR-3B due 22nd/24th); CGST Rules 59, 61, 61A", sourceUrl: TIC, effectiveFrom: "2021-01-01",
  },
  // ── Beyond GST: the business compliance library (src/compliance/library.ts has the dates). Checked 6 Dec 2026. ──
  {
    code: "IT-ADVANCE-TAX", title: "Advance income tax: when and how much",
    body: "A business whose income tax for the year will be ₹10,000 or more pays it in advance during the year: at least 15% by 15 June, 45% by 15 September, 75% by 15 December and 100% by 15 March. A business on presumptive taxation (section 44AD / 44ADA of the 1961 Act, carried into the Income-tax Act 2025) may pay the whole amount by 15 March. Paying less than due on an instalment date costs interest of 1% a month on the shortfall.",
    sourceName: "Income-tax Act 2025 (in force from 1 April 2026), advance tax provisions (earlier sections 208, 211, 234B and 234C of the 1961 Act)", sourceUrl: "https://www.incometaxindia.gov.in/", effectiveFrom: "2026-04-01",
  },
  {
    code: "IT-ITR-DUE", title: "Income tax return due dates for a business",
    body: "A business or professional whose accounts do not need a tax audit files the income tax return by 31 August (from assessment year 2026-27, under the Finance Act 2026; earlier it was 31 July). Businesses that need a tax audit, and companies, file by 31 October, and the tax audit report is due by 30 September. A tax audit is needed when sales are above ₹1 crore, or above ₹10 crore if cash receipts and payments are each 5% or less. Filing late costs a fee of up to ₹5,000 (₹1,000 if total income is up to ₹5 lakh) plus 1% a month interest on unpaid tax, and business losses cannot be carried forward.",
    sourceName: "Income-tax return due dates (Finance Act 2026: 31 Aug for non-audit business); tax audit thresholds", sourceUrl: "https://www.incometax.gov.in/iec/foportal/", effectiveFrom: "2026-04-01",
  },
  {
    code: "TDS-DUE", title: "TDS: deposit, quarterly statements and certificates",
    body: "Tax deducted at source (TDS) in a month must be paid to the government by the 7th of the next month; tax deducted in March can be paid by 30 April. From 1 April 2026 (Income-tax Act 2025) the quarterly statements are Form 138 for salaries (it replaced Form 24Q) and Form 140 for other resident payments (it replaced Form 26Q); TCS uses Form 143. They are due by 31 July, 31 October, 31 January and 31 May. The quarter January–March 2026 still used the old forms. TDS certificates: Form 131 (was 16A) within 15 days of the statement due date, and Form 130 (was Form 16) to employees by 15 June. Late payment costs 1.5% a month interest; a late statement costs ₹200 a day up to the TDS amount.",
    sourceName: "Income-tax Act 2025 and Income-tax Rules 2026: TDS forms 138, 140, 143, 130, 131 from 1 April 2026", sourceUrl: "https://www.tdscpc.gov.in/", effectiveFrom: "2026-04-01",
  },
  {
    code: "PF-ESI", title: "PF and ESI for staff",
    body: "The Code on Social Security 2020 is in force from 21 November 2025. EPF applies to an establishment with 20 or more employees; ESI applies with 10 or more employees and covers employees earning up to ₹21,000 a month. Both are paid monthly: upload the ECR and pay PF on the EPFO portal, and pay ESI on the ESIC portal, by the 15th of the next month. Late PF costs 12% a year interest plus damages of 5% to 25% a year; late ESI also attracts interest and damages. Smaller establishments may join voluntarily.",
    sourceName: "Code on Social Security 2020 (from 21 Nov 2025); EPF Scheme 1952; ESI (General) Regulations — due by the 15th", sourceUrl: "https://www.epfindia.gov.in/", effectiveFrom: "2025-11-21",
  },
  {
    code: "WAGES-CODE", title: "Labour codes: wages, appointment letters",
    body: "Four labour codes replaced 29 labour laws from 21 November 2025: the Code on Wages 2019, the Industrial Relations Code 2020, the Code on Social Security 2020 and the Occupational Safety, Health and Working Conditions (OSH) Code 2020. Under the Code on Wages, monthly wages must be paid before the 7th of the next month, with equal pay and a minimum wage. Under the OSH Code every worker must be given an appointment letter. Some central and State rules under the codes were still being notified, so State-level details can differ.",
    sourceName: "Code on Wages 2019 (Section 17); OSH Code 2020 (Section 6); Ministry of Labour notification, 21 Nov 2025", sourceUrl: "https://labour.gov.in/", effectiveFrom: "2025-11-21",
  },
  {
    code: "PT-KARNATAKA", title: "Professional tax in Karnataka",
    body: "In Karnataka, from 1 April 2025, an employer deducts professional tax of ₹200 a month from each employee whose salary is ₹25,000 a month or more, and ₹300 in February (₹2,500 a year at most), and pays it by the 20th of the next month. Employees earning less than ₹25,000 pay nothing. A business enrolled under the Act pays its own ₹2,500 for the year by 30 April. Other States have their own rates and dates.",
    sourceName: "Karnataka Tax on Professions, Trades, Callings and Employments Act 1976 (slabs from 1 April 2025)", sourceUrl: "https://pt.kar.nic.in/", effectiveFrom: "2025-04-01",
  },
  {
    code: "FSSAI-LICENCE", title: "FSSAI: perpetual registration/licence, annual FoSCoS fee, and Form D-1",
    body: "Every food business needs FSSAI basic registration (turnover up to ₹12 lakh), a State licence, or a Central licence. Effective 1 April 2026, FSSAI licences and registrations carry perpetual validity subject to paying the annual FoSCoS fee on time—missing the annual fee triggers automatic deemed suspension. State and Central licence holders must also file the Form D-1 annual return on FoSCoS by 31 May (even if turnover is ₹0); late Form D-1 filing carries a ₹100/day penalty capped at 5× the annual fee. Basic registration holders do not file Form D-1.",
    sourceName: "FSS (Licensing and Registration) Regulations 2011, Reg 2.1.13 & FoSCoS Perpetual Validity Rules (w.e.f. 1 April 2026)", sourceUrl: "https://foscos.fssai.gov.in/", effectiveFrom: "2026-04-01",
  },
  {
    code: "FSSAI-TIERS", title: "Which FSSAI registration or licence do I need (Basic, State, or Central)?",
    body: "On FoSCoS (foscos.fssai.gov.in): (1) Basic Registration (Form A) is for petty food businesses with annual turnover up to ₹12 lakh (small shops, hawkers, home kitchens, petty retailers). (2) State Licence (Form B) is for turnover above ₹12 lakh up to ₹20 crore within one State (restaurants, bakeries, mid-size food manufacturers, warehouses, transporters within State limits). (3) Central Licence (Form B) is for turnover above ₹20 crore, or importers/exporters, e-commerce food sellers, or businesses operating in more than one State. From 1 April 2026, licences hold perpetual validity with an annual FoSCoS fee.",
    sourceName: "Food Safety and Standards (Licensing and Registration of Food Businesses) Regulations 2011, Reg 2.1.1–2.1.2 & Schedule 1", sourceUrl: "https://foscos.fssai.gov.in/", effectiveFrom: "2011-08-05",
  },
  {
    code: "FSSAI-RENEWAL-PENALTY", title: "FSSAI annual fee, deemed suspension, display on bills, and penalties",
    body: "Effective 1 April 2026, FSSAI licences moved to perpetual validity with an annual FoSCoS fee (missing the annual fee triggers automatic deemed suspension). Late Form D-1 annual returns still attract ₹100/day penalty capped at 5× the annual fee, and pre-April 2026 expired licences carried legacy ₹100/day late renewal fines. Running a food business without an active FSSAI registration or licence is punishable under Section 63 of the FSS Act 2006 with imprisonment up to 6 months and a fine up to ₹5 lakh. The 14-digit FSSAI number must also be printed on invoices, receipts, and displayed at the shop.",
    sourceName: "FSS Act 2006 s.63; FSS Regulations 2011; FSSAI Perpetual Validity Circular (w.e.f. 1 April 2026)", sourceUrl: "https://foscos.fssai.gov.in/", effectiveFrom: "2026-04-01",
  },
  {
    code: "RCM-GTA", title: "Reverse charge (RCM) on goods transport (GTA) freight",
    body: "When you hire a Goods Transport Agency (GTA) that has not opted to pay tax under forward charge (12%), you—the recipient business—must pay 5% GST under Reverse Charge Mechanism (RCM) in cash via GSTR-3B Table 3.1(d) (input tax credit cannot be used to pay RCM tax). Once paid in cash, you can claim that 5% GST back as input tax credit in Table 4A(3) in the same return if the freight is for business supplies.",
    sourceName: "CGST Act 2017, s.9(3); Notification 13/2017-CT(R) as amended (GTA 5% RCM vs 12% forward charge)", sourceUrl: TIC, effectiveFrom: "2022-07-18",
  },
  {
    code: "UDYAM-MSME", title: "Udyam MSME registration: free, online, and payment protection",
    body: "Any micro, small, or medium manufacturing or service business can register free online at udyamregistration.gov.in using Aadhaar and PAN—no documents need to be uploaded and there is no government fee. Once registered, your Udyam number gives 45-day buyer payment protection under Section 15 of the MSMED Act (with tax deduction disallowance under Section 43B(h) if buyers pay late), easier priority-sector bank loans, and tender exemptions.",
    sourceName: "MSMED Act 2006; Ministry of MSME Udyam Registration Notification", sourceUrl: "https://udyamregistration.gov.in/", effectiveFrom: "2020-07-01",
  },
  {
    code: "TRADE-POLLUTION-FIRE", title: "Municipal trade licence, pollution consent, and fire NOC",
    body: "Shops, restaurants, workshops, and godowns generally require a Municipal Trade Licence from the local city corporation or panchayat (renewed annually). Manufacturing, food-processing, chemical, or dust/smoke-generating units also require Consent to Establish (CTE) and Consent to Operate (CTO) from the State Pollution Control Board, and a Fire NOC where building height, seating, or hazardous stock rules apply. Check your local municipal or State Single Window portal for exact fees and renewal dates.",
    sourceName: "State Municipal Corporation Acts; Water Act 1974 & Air Act 1981 (SPCB Consent); State Fire Services rules", sourceUrl: "https://www.nsws.gov.in/", effectiveFrom: "2021-09-22",
  },
  {
    code: "ROC-ANNUAL", title: "Company annual filings (ROC)",
    body: "A private company holds its annual general meeting within six months of the year end (by 30 September), then files ADT-1 within 15 days of the AGM (auditor appointment), AOC-4 within 30 days (financial statements) and MGT-7 or MGT-7A within 60 days (annual return). DPT-3 is due by 30 June. Late filing costs ₹100 a day extra fee with no upper limit for AOC-4 and MGT-7. An LLP files Form 11 by 30 May and Form 8 by 30 October.",
    sourceName: "Companies Act 2013, Sections 92, 96, 137, 139; Companies (Acceptance of Deposits) Rules, Rule 16A; LLP Rules 2009, Rules 24 and 25", sourceUrl: "https://www.mca.gov.in/", effectiveFrom: "2014-04-01",
  },
  {
    code: "DIR3-KYC", title: "Director KYC once every three years",
    body: "From 31 March 2026, a person holding a DIN files DIR-3 KYC once in every three financial years, by 30 June, instead of every year. A director who filed for 2025-26 does not need to file again for 2026-27 and 2027-28 if nothing changed. Any change of mobile number, email or residential address must still be updated within 30 days. If KYC is not filed, the DIN is deactivated and a ₹5,000 fee applies to reactivate it.",
    sourceName: "Companies (Appointment and Qualification of Directors) Amendment Rules 2025, G.S.R. 943(E), from 31 March 2026", sourceUrl: "https://www.mca.gov.in/", effectiveFrom: "2026-03-31",
  },
  {
    code: "MSME-45-DAYS", title: "Pay micro and small suppliers within 45 days",
    body: "A buyer must pay a micro or small enterprise supplier (registered on Udyam) within the agreed time, which cannot be more than 45 days, or within 15 days if there is no written agreement. Late payment carries compound interest at three times the RBI bank rate. For income tax, an amount owed to such a supplier beyond this time is allowed as an expense only in the year it is actually paid. Companies that owe micro or small suppliers for more than 45 days file MSME-1 every half-year: by 31 October (April–September) and by 30 April (October–March).",
    sourceName: "MSMED Act 2006, Sections 15 and 16; Income-tax 1961 Act section 43B(h) (carried into the 2025 Act); Companies Act Section 405, MSME-1 order", sourceUrl: "https://www.mca.gov.in/", effectiveFrom: "2024-04-01",
  },
  {
    code: "IEC-UPDATE", title: "Import–export code: yearly update",
    body: "Every holder of an Importer-Exporter Code (IEC) must update or confirm its details on the DGFT website every year between April and June, even if nothing changed. An IEC that is not updated is deactivated until it is updated.",
    sourceName: "Foreign Trade Policy 2023, paragraph 2.13 (earlier FTP 2015-20 para 2.09)", sourceUrl: "https://www.dgft.gov.in/", effectiveFrom: "2023-04-01",
  },
  {
    code: "SHOPS-ACT", title: "Shops and Establishments registration",
    body: "A shop, office, godown or other commercial establishment must register under its State's Shops and Establishments Act, usually within 30 days of opening, and renew or update it as the State requires. In Karnataka this is the Karnataka Shops and Commercial Establishments Act 1961. Working hours, weekly holidays and leave for staff follow this Act. Check your State Labour Department portal (such as e-Karmika in Karnataka) for exact renewal periods and exemptions.",
    sourceName: "Karnataka Shops and Commercial Establishments Act 1961 (and the Act of each State)", sourceUrl: "https://labour.gov.in/", effectiveFrom: "1961-01-01",
  },
];
