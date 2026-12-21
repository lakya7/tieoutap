/** Money parsing/formatting. Integer minor units only — no fractional
 * arithmetic ever touches money. */
import type { Cents } from "./models.js";

/** Extracts an explicit currency symbol or leading ISO code from an amount cell, if present. */
export function detectCurrency(raw: string): string | null {
  let s = raw.trim();
  if (s.startsWith("(") && s.endsWith(")")) s = s.slice(1, -1).trim();
  if (s.startsWith("-") || s.startsWith("+")) s = s.slice(1).trim();
  const iso = /^(USD|EUR|GBP|CAD|AUD|INR|CHF)\s+/i.exec(s);
  if (iso && iso[1]) return iso[1].toUpperCase();
  if (s.startsWith("€")) return "EUR";
  if (s.startsWith("£")) return "GBP";
  if (s.startsWith("¥")) return "JPY";
  if (s.startsWith("$")) return "USD";
  return null;
}

export function parseAmount(raw: string): Cents {
  let s = raw.trim();
  if (!s) throw new Error("empty amount");

  let sign = 1;
  // Accounting parentheses: "(2,760.00)" or "($2,760.00)"
  if (s.startsWith("(") && s.endsWith(")")) {
    sign = -1;
    s = s.slice(1, -1).trim();
  }
  // Leading or trailing sign (SAP FBL1N uses trailing minus, e.g. "2,760.00-")
  if (s.startsWith("-")) {
    sign *= -1;
    s = s.slice(1).trim();
  } else if (s.startsWith("+")) {
    s = s.slice(1).trim();
  } else if (s.endsWith("-")) {
    sign *= -1;
    s = s.slice(0, -1).trim();
  }

  // Strip common currency symbols / leading ISO currency codes (e.g. "$", "€", "£", "USD ")
  s = s.replace(/^(?:[$€£¥]|(?:USD|EUR|GBP|CAD|AUD|INR|CHF)\s+)/i, "").trim();
  if (s.startsWith("-")) {
    sign *= -1;
    s = s.slice(1).trim();
  }

  // Detect European decimal comma: either "1.234,56" (dot before comma) or "1234,56" (single comma with 1-2 trailing digits)
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  if (lastComma !== -1 && (lastDot < lastComma || (lastDot === -1 && s.length - lastComma - 1 <= 2))) {
    // Only treat comma as decimal if there's 1-2 digits after it (not "1,234" which has 3 digits)
    const afterComma = s.slice(lastComma + 1);
    if (afterComma.length <= 2 && /^[0-9]+$/.test(afterComma)) {
      s = s.slice(0, lastComma).replace(/[.,\s]/g, "") + "." + afterComma;
    } else {
      s = s.replace(/,/g, "");
    }
  } else {
    s = s.replace(/,/g, "");
  }

  const dot = s.indexOf(".");
  const whole = dot === -1 ? s : s.slice(0, dot);
  const frac = dot === -1 ? "" : s.slice(dot + 1);
  const digits = /^[0-9]+$/;
  if (
    !s ||
    frac.length > 2 ||
    !digits.test(whole + frac) ||
    (whole && !digits.test(whole)) ||
    (frac && !digits.test(frac))
  ) {
    throw new Error(`bad amount: ${JSON.stringify(raw)}`);
  }
  const frac2 = frac.padEnd(2, "0");
  return sign * (parseInt(whole || "0", 10) * 100 + parseInt(frac2, 10));
}

/** Signed cents as a plain decimal string, e.g. -276000 -> "-2760.00". */
export function formatCents(cents: Cents): string {
  const sign = cents < 0 ? "-" : "";
  const mag = Math.abs(cents);
  const whole = Math.trunc(mag / 100);
  const frac = String(mag % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

/** With thousands separators for the human report, e.g. 5916500 -> "59,165.00". */
export function formatCentsGrouped(cents: Cents): string {
  const sign = cents < 0 ? "-" : "";
  const mag = Math.abs(cents);
  const whole = Math.trunc(mag / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = String(mag % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}
