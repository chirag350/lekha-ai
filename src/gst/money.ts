export const toPaise = (rupees: number | string | null | undefined): number => {
  if (rupees === null || rupees === undefined || rupees === "") return 0;
  const n = typeof rupees === "number" ? rupees : Number(String(rupees).replace(/[₹,\s]/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};

const LOCALE = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" } as const;

/** ₹1,23,456 (no paise when whole). Always Latin digits so numbers read the same everywhere. */
export function formatINR(paise: number, lang: keyof typeof LOCALE = "en", opts: { paise?: boolean } = {}): string {
  const rupees = paise / 100;
  const showPaise = opts.paise ?? !Number.isInteger(rupees);
  // Indian digit grouping (1,23,456) in every language; ICU does not group this way for every Indian locale.
  void LOCALE[lang];
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR",
    minimumFractionDigits: showPaise ? 2 : 0, maximumFractionDigits: showPaise ? 2 : 0,
  }).format(rupees);
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
