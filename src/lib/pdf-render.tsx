import path from "node:path";
import { Document, Page, Text, View, StyleSheet, Font, renderToBuffer } from "@react-pdf/renderer";
import { formatINR } from "@/gst/money";
import { STATES } from "@/gst/gstin";

const F = (f: string) => path.join(process.cwd(), "assets/fonts", f);
let registered = false;
function fonts() {
  if (registered) return;
  Font.register({ family: "Noto", fonts: [{ src: F("noto-sans-latin-400-normal.woff") }, { src: F("noto-sans-latin-700-normal.woff"), fontWeight: 700 }] });
  Font.register({ family: "NotoDeva", fonts: [{ src: F("noto-sans-devanagari-devanagari-400-normal.woff") }, { src: F("noto-sans-devanagari-devanagari-700-normal.woff"), fontWeight: 700 }] });
  Font.register({ family: "NotoKnda", fonts: [{ src: F("noto-sans-kannada-kannada-400-normal.woff") }, { src: F("noto-sans-kannada-kannada-700-normal.woff"), fontWeight: 700 }] });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

const INK = "#1d2340", RED = "#b3261e", MUTED = "#6b6a63", LINE = "#e4ddcf", PAPER = "#fbf8f1";
const s = StyleSheet.create({
  page: { padding: 36, fontSize: 9.5, fontFamily: ["Noto", "NotoDeva", "NotoKnda"] as unknown as string, color: INK, backgroundColor: "#ffffff" },
  brand: { fontSize: 16, fontWeight: 700, color: RED },
  h1: { fontSize: 14, fontWeight: 700, marginTop: 6 },
  muted: { color: MUTED },
  banner: { marginTop: 10, padding: 8, backgroundColor: PAPER, border: `1pt solid ${RED}`, borderRadius: 4 },
  section: { marginTop: 14 },
  h2: { fontSize: 11, fontWeight: 700, marginBottom: 6 },
  row: { flexDirection: "row", borderBottom: `0.5pt solid ${LINE}`, paddingVertical: 4 },
  th: { fontWeight: 700, color: MUTED },
  cell: { flex: 1 }, cellR: { flex: 1, textAlign: "right" }, wide: { flex: 2.4 },
  total: { flexDirection: "row", paddingVertical: 6, fontWeight: 700, fontSize: 11 },
  foot: { position: "absolute", bottom: 24, left: 36, right: 36, fontSize: 7.5, color: MUTED, textAlign: "center" },
});
const R = (p: number) => formatINR(p, "en", { paise: true });

type Heads = { igst: number; cgst: number; sgst: number; cess: number };
type Line = Heads & { taxable: number; billIds: string[] };
export type ReturnPdfData = {
  business: { name: string; gstin: string | null }; period: string; monthLabel: string; status: string; simRef?: string | null;
  g3: { outward: Line; itcAvailable: Line; itcWaiting: Line; itcRejected: Line; cash: Heads; creditUsed: Heads; carryForward: Heads; cashTotal: number };
  bills: Record<string, { no: string | null; party: string | null; date: string | null; total: number; kind: string }>;
  dueDate: string;
};

export async function returnPdf(d: ReturnPdfData): Promise<Buffer> {
  fonts();
  const refs = (ids: string[]) => ids.map((id) => d.bills[id]?.no ?? "?").join(", ");
  const line = (label: string, l: Line) => (
    <View style={s.row} wrap={false}>
      <Text style={s.wide}>{label}{"\n"}<Text style={[s.muted, { fontSize: 7.5 }]}>Bills: {refs(l.billIds) || "—"}</Text></Text>
      <Text style={s.cellR}>{R(l.taxable)}</Text><Text style={s.cellR}>{R(l.igst)}</Text><Text style={s.cellR}>{R(l.cgst)}</Text><Text style={s.cellR}>{R(l.sgst)}</Text>
    </View>
  );
  const doc = (
    <Document title={`GSTR-3B draft ${d.period}`} author="Lekha.ai">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>Lekha.ai</Text>
        <Text style={s.h1}>GSTR-3B {d.status === "filed" ? "" : "draft "}— {d.monthLabel}</Text>
        <Text style={s.muted}>{d.business.name} · GSTIN {d.business.gstin ?? "not added"} · Due {d.dueDate}</Text>
        <View style={s.banner}>
          <Text>{d.status === "filed" ? `Filed (SIMULATED). Ref ${d.simRef}. A real filing needs a licensed GST provider.` : "Draft only. Nothing is filed until you approve. Every number below lists the bills it comes from."}</Text>
        </View>
        <View style={s.section}>
          <View style={[s.row, s.th]}><Text style={s.wide}>Table</Text><Text style={s.cellR}>Taxable</Text><Text style={s.cellR}>IGST</Text><Text style={s.cellR}>CGST</Text><Text style={s.cellR}>SGST</Text></View>
          {line("3.1(a) Your sales (outward taxable supplies)", d.g3.outward)}
          {line("4(A) Tax credit you can take (supplier filed)", d.g3.itcAvailable)}
          {line("Tax credit waiting (supplier not filed / not checked)", d.g3.itcWaiting)}
          {line("Tax credit not taken (rejected or not allowed)", d.g3.itcRejected)}
        </View>
        <View style={s.section}>
          <Text style={s.h2}>Tax to pay</Text>
          <View style={[s.row, s.th]}><Text style={s.wide}></Text><Text style={s.cellR}>IGST</Text><Text style={s.cellR}>CGST</Text><Text style={s.cellR}>SGST</Text><Text style={s.cellR}>Cess</Text></View>
          <View style={s.row}><Text style={s.wide}>Paid from tax credit</Text>{(["igst", "cgst", "sgst", "cess"] as const).map((k) => <Text key={k} style={s.cellR}>{R(d.g3.creditUsed[k])}</Text>)}</View>
          <View style={s.row}><Text style={s.wide}>Paid in cash</Text>{(["igst", "cgst", "sgst", "cess"] as const).map((k) => <Text key={k} style={s.cellR}>{R(d.g3.cash[k])}</Text>)}</View>
          <View style={s.total}><Text style={s.wide}>Total cash to pay</Text><Text style={[s.cellR, { color: RED }]}>{R(d.g3.cashTotal)}</Text></View>
        </View>
        <View style={s.section}>
          <Text style={s.h2}>Bills in this return</Text>
          {Object.entries(d.bills).map(([id, b]) => (
            <View key={id} style={s.row} wrap={false}>
              <Text style={s.cell}>{b.kind === "sale" ? "Sale" : "Purchase"}</Text><Text style={s.cell}>{b.no ?? "—"}</Text>
              <Text style={s.wide}>{b.party ?? "—"}</Text><Text style={s.cell}>{b.date ?? ""}</Text><Text style={s.cellR}>{R(b.total)}</Text>
            </View>
          ))}
        </View>
        <Text style={s.foot} fixed>Prepared by Lekha.ai from your confirmed bills. Calculated by tested code (CGST Act s.49, Rule 88A set-off order).</Text>
      </Page>
    </Document>
  );
  return renderToBuffer(doc);
}

export type SaleInvoiceData = {
  seller: { name: string; gstin: string | null; address: string | null; stateCode: string | null };
  buyer: { name: string | null; gstin: string | null };
  invoiceNo: string; invoiceDate: string; placeOfSupply: string | null;
  items: { description: string; hsn?: string | null; qty?: number | null; unit?: string | null; ratePct?: number | null; taxablePaise: number }[];
  taxable: number; cgst: number; sgst: number; igst: number; total: number;
  /** Marks the document as demo sample data. */
  sample?: boolean;
  /** Demo only: a faded print with a smudged invoice number, like an old thermal or carbon copy. */
  faded?: boolean;
  /** Heading, e.g. "DELIVERY CHALLAN" (default "TAX INVOICE"). */
  title?: string;
  /** Narrow 80 mm thermal-printer receipt layout (evaluation set). */
  thermal?: boolean;
};

export async function saleInvoicePdf(d: SaleInvoiceData): Promise<Buffer> {
  fonts();
  const pos = d.placeOfSupply ? `${d.placeOfSupply} - ${STATES[d.placeOfSupply] ?? ""}` : "—";
  const doc = (
    <Document title={d.faded ? "Tax invoice" : `Tax invoice ${d.invoiceNo}`} author={d.seller.name}>
      <Page size={d.thermal ? [227, 680] : "A4"} style={[s.page, ...(d.thermal ? [{ padding: 12, fontSize: 7 }] : []), ...(d.faded ? [{ color: "#a8a29a", backgroundColor: "#f4efe4" }] : [])]}>
        {d.sample ? <Text fixed style={{ position: "absolute", top: 330, left: 90, fontSize: 90, color: "#f1e3e1", transform: "rotate(-30deg)", fontWeight: 700 }}>SAMPLE</Text> : null}
        <Text style={s.h1}>{d.title ?? "TAX INVOICE"}</Text>
        <View style={[s.section, { flexDirection: "row", gap: 20 }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: 700, fontSize: 11 }}>{d.seller.name}</Text>
            {d.seller.address ? <Text>{d.seller.address}</Text> : null}
            <Text>GSTIN: {d.seller.gstin ?? "—"}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View>
              {/* Faded: the smudged characters are left out of the file too, so a reader can't lift them from the PDF text layer. */}
              <Text>Invoice no: {d.faded ? d.invoiceNo.slice(0, 2) + "\u00a0".repeat(d.invoiceNo.length - 2) : d.invoiceNo}</Text>
              {d.faded ? <View style={{ position: "absolute", top: -1, left: 44, width: 64, height: 12, backgroundColor: "#cdc5b6", borderRadius: 5 }} /> : null}
            </View>
            <Text>Date: {d.invoiceDate}</Text><Text>Place of supply: {pos}</Text>
          </View>
        </View>
        <View style={s.section}>
          <Text style={s.muted}>Bill to</Text>
          <Text style={{ fontWeight: 700 }}>{d.buyer.name ?? "—"}</Text>
          {d.buyer.gstin ? <Text>GSTIN: {d.buyer.gstin}</Text> : null}
        </View>
        <View style={s.section}>
          <View style={[s.row, s.th]}><Text style={s.wide}>Item</Text><Text style={s.cell}>HSN</Text><Text style={s.cellR}>Qty</Text><Text style={s.cellR}>GST %</Text><Text style={s.cellR}>Taxable</Text></View>
          {d.items.map((i, n) => (
            <View key={n} style={s.row}><Text style={s.wide}>{i.description}</Text><Text style={s.cell}>{i.hsn ?? ""}</Text>
              <Text style={s.cellR}>{i.qty != null ? `${i.qty} ${i.unit ?? ""}` : ""}</Text><Text style={s.cellR}>{i.ratePct ?? ""}</Text><Text style={s.cellR}>{R(i.taxablePaise)}</Text></View>
          ))}
          <View style={s.row}><Text style={s.wide}>Taxable value</Text><Text style={s.cellR}>{R(d.taxable)}</Text></View>
          {d.igst ? <View style={s.row}><Text style={s.wide}>IGST</Text><Text style={s.cellR}>{R(d.igst)}</Text></View> : <>
            <View style={s.row}><Text style={s.wide}>CGST</Text><Text style={s.cellR}>{R(d.cgst)}</Text></View>
            <View style={s.row}><Text style={s.wide}>SGST</Text><Text style={s.cellR}>{R(d.sgst)}</Text></View></>}
          <View style={s.total}><Text style={s.wide}>Total</Text><Text style={s.cellR}>{R(d.total)}</Text></View>
        </View>
        <Text style={[s.section, s.muted]}>For {d.seller.name} — Authorised signatory</Text>
        <Text style={s.foot} fixed>{d.sample ? "Sample document for the Lekha.ai demo. Not a real invoice." : "Made with Lekha.ai"}</Text>
      </Page>
    </Document>
  );
  return renderToBuffer(doc);
}
