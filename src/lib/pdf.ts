import type { ReturnPdfData, SaleInvoiceData } from "./pdf-render";
export type { ReturnPdfData, SaleInvoiceData };

/**
 * PDF making, loaded only when a PDF is made. @react-pdf is heavy and reads font and layout data when it loads,
 * so keeping it out of the import graph keeps every other page fast and working even where it can't load.
 */
export async function returnPdf(d: ReturnPdfData): Promise<Buffer> {
  return (await import("./pdf-render")).returnPdf(d);
}

export async function saleInvoicePdf(d: SaleInvoiceData): Promise<Buffer> {
  return (await import("./pdf-render")).saleInvoicePdf(d);
}
