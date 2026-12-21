/** CSV loading for Phase 1, browser-friendly: parses CSV text (no filesystem
 * access here). Statement CSV is pre-parsed (hand-typed from a PDF). */
import type { LedgerLine, StatementLine } from "./models.js";
import { detectCurrency, parseAmount } from "./money.js";
import { normaliseRef } from "./normalise.js";

/** Minimal CSV parser: quoted fields with "" escapes, \r\n or \n line ends. */
export function parseCsv(text: string): Record<string, string>[] {
  if (text.startsWith("\uFEFF")) text = text.slice(1);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift() ?? [];
  return rows
    .filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ""))
    .map((r) => Object.fromEntries(header.map((h, j) => [h, r[j] ?? ""])));
}

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

function isoFromParts(year: number, month: number, day: number, raw: string): string {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error(`bad date: ${raw}`);
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

type SlashOrder = "MDY" | "DMY";

/** Detects file-wide slash date order: if any row has first component > 12 (e.g. 30/06/2026),
 * the whole file is treated as day-first (DD/MM/YYYY) so ambiguous dates like 07/06/2026 stay consistent. */
function detectSlashOrder(rows: Record<string, string>[]): SlashOrder {
  for (const row of rows) {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec((row["date"] ?? "").trim());
    if (m && Number(m[1]) > 12) return "DMY";
  }
  return "MDY";
}

function parseDate(raw: string, slashOrder: SlashOrder = "MDY"): string {
  const s = raw.trim();
  // ISO: YYYY-MM-DD or YYYY/MM/DD
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(s);
  if (m) return isoFromParts(Number(m[1]), Number(m[2]), Number(m[3]), raw);

  // SAP FBL1N: DD.MM.YYYY
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (m) return isoFromParts(Number(m[3]), Number(m[2]), Number(m[1]), raw);

  // Oracle Fusion / EBS: DD-Mon-YYYY or DD-Mon-YY (e.g. "15-Jul-2026" or "15-JUL-26")
  m = /^(\d{1,2})[-\s]([A-Za-z]{3})[-\s](\d{2}|\d{4})$/.exec(s);
  if (m && m[1] && m[2] && m[3]) {
    const mon = MONTHS[m[2].toLowerCase()];
    if (mon) {
      const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
      return isoFromParts(y, Number(mon), Number(m[1]), raw);
    }
  }

  // Slash dates: honor unambiguous dates first (a > 12 => DMY, b > 12 => MDY),
  // then fall back to file-level slashOrder for ambiguous dates (both <= 12).
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const y = Number(m[3]);
    if (a > 12) return isoFromParts(y, b, a, raw);
    if (b > 12) return isoFromParts(y, a, b, raw);
    return slashOrder === "DMY"
      ? isoFromParts(y, b, a, raw)
      : isoFromParts(y, a, b, raw);
  }

  throw new Error(`bad date: ${raw}`);
}

function normaliseDocType(raw: string, amountCents: number): string {
  const s = raw.trim().toUpperCase();
  if (!s) return amountCents < 0 ? "CRN" : "INV";
  if (s === "INV" || s === "CRN" || s === "PMT") return s;
  // SAP FBL1N document types: KR/RE/RN = vendor invoice, KG = credit memo, KZ/ZP = payment
  if (s === "KR" || s === "RE" || s === "RN") return "INV";
  if (s === "KG") return "CRN";
  if (s === "KZ" || s === "ZP") return "PMT";
  // Oracle Fusion / EBS / QuickBooks / Xero labels
  if (s === "STANDARD" || s === "INVOICE" || s === "BILL" || s === "PREPAYMENT" || s === "DEBIT") {
    return "INV";
  }
  if (s === "CREDIT" || s === "CREDIT MEMO" || s === "CREDIT NOTE" || s === "CM" || s === "CN") {
    return "CRN";
  }
  if (s === "PAYMENT" || s === "PAY" || s === "WIRE" || s === "CHECK") {
    return "PMT";
  }
  return s;
}

export function loadStatementCsv(text: string): StatementLine[] {
  const rows = parseCsv(text);
  const slashOrder = detectSlashOrder(rows);
  return rows.map((row, i) => {
    const rawRef = (row["ref"] ?? "").trim();
    const rawAmount = row["amount"] ?? "";
    const amount = parseAmount(rawAmount);
    const currency =
      (row["currency"] ?? "").trim().toUpperCase() || detectCurrency(rawAmount) || "USD";
    return {
      id: `S${i + 1}`,
      raw_ref: rawRef,
      normalised_ref: normaliseRef(rawRef),
      doc_date: parseDate(row["date"] ?? "", slashOrder),
      doc_type: normaliseDocType(row["type"] ?? "", amount),
      amount,
      currency,
      po_number: (row["po"] ?? "").trim(),
    };
  });
}

export function loadLedgerCsv(text: string): LedgerLine[] {
  const rows = parseCsv(text);
  const slashOrder = detectSlashOrder(rows);
  const lines: LedgerLine[] = rows.map((row, i) => {
    const rawRef = (row["ref"] ?? "").trim();
    const rawOpen = row["open"] ?? "";
    const open = parseAmount(rawOpen);
    const rawOrig = (row["original"] ?? "").trim();
    const original = rawOrig === "" ? open : parseAmount(rawOrig);
    const currency =
      (row["currency"] ?? "").trim().toUpperCase() ||
      detectCurrency(rawOpen) ||
      detectCurrency(rawOrig) ||
      "USD";
    return {
      id: `L${i + 1}`,
      supplier: (row["supplier"] ?? "").trim(),
      raw_ref: rawRef,
      normalised_ref: normaliseRef(rawRef),
      doc_date: parseDate(row["date"] ?? "", slashOrder),
      doc_type: normaliseDocType(row["type"] ?? "", open),
      original_amount: original,
      open_amount: open,
      currency,
      po_number: (row["po"] ?? "").trim(),
    };
  });

  // SAP FBL1N credit-normal AP subledgers export vendor invoices (KR/RE/RN) as negative
  // credits and credit memos (KG) as positive debits. Only flip signs when the export uses
  // SAP credit-normal doc types and every invoice has negative original & open amounts —
  // never flip standard INV rows (which may legitimately be negative when overpaid).
  const SAP_TYPES = new Set(["KR", "RE", "RN", "KG", "KZ", "ZP"]);
  const hasSapDocType = rows.some((r) => SAP_TYPES.has((r["type"] ?? "").trim().toUpperCase()));
  const invoices = lines.filter((l) => l.doc_type === "INV");
  const credits = lines.filter((l) => l.doc_type === "CRN");
  if (
    hasSapDocType &&
    invoices.length > 0 &&
    invoices.every((l) => l.original_amount < 0 && l.open_amount < 0) &&
    credits.every((l) => l.open_amount >= 0)
  ) {
    return lines.map((l) => ({
      ...l,
      original_amount: -l.original_amount,
      open_amount: -l.open_amount,
    }));
  }

  return lines;
}
