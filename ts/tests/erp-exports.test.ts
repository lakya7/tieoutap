import { describe, expect, it } from "vitest";
import { loadLedgerCsv, loadStatementCsv, parseAmount, reconcile } from "../src/index.js";

describe("real-world ERP export formats (Oracle Fusion & SAP FBL1N)", () => {
  it("parses SAP trailing minus, Oracle parentheses, currency symbols, and EU decimals", () => {
    expect(parseAmount("2,760.00-")).toBe(-276000);
    expect(parseAmount("2.760,00-")).toBe(-276000);
    expect(parseAmount("(2,760.00)")).toBe(-276000);
    expect(parseAmount("($2,760.00)")).toBe(-276000);
    expect(parseAmount("$15,780.00")).toBe(1578000);
    expect(parseAmount("USD 15,780.00")).toBe(1578000);
    expect(parseAmount("€15.780,00")).toBe(1578000);
  });

  it("reconciles an Oracle Fusion Cloud Payables Trial Balance export to 0.00 unexplained", () => {
    const statementCsv = [
      "ref,date,type,amount,po",
      '88214,03-Jun-2026,INVOICE,"$4,820.00",45012',
      '88367,11-Jun-2026,INVOICE,"$12,450.00",45033',
      '1147,24-Jun-2026,CREDIT MEMO,"($2,760.00)",',
      '88802,15-Jul-2026,INVOICE,"$15,780.00",45140',
    ].join("\n");

    const oracleFusionLedgerCsv = [
      "ref,supplier,date,type,original,open,currency,po",
      '88214,MERIDIAN IND SUPPLIES,05-Jun-2026,STANDARD,"$4,820.00","$4,820.00",USD,45012',
      '88367,MERIDIAN IND SUPPLIES,13-Jun-2026,STANDARD,"$12,450.00","$2,450.00",USD,45033',
    ].join("\n");

    const stmt = loadStatementCsv(statementCsv);
    const ledger = loadLedgerCsv(oracleFusionLedgerCsv);
    const result = reconcile(stmt, ledger, "MERIDIAN IND SUPPLIES", "2026-07-31");

    expect(result.bridge.ties_out).toBe(true);
    expect(result.bridge.statement_total).toBe(3029000);
    expect(result.bridge.ledger_open_total).toBe(727000);
    expect(result.findings.map((f) => f.type).sort()).toEqual([
      "PART_PAYMENT",
      "UNCLAIMED_CREDIT",
      "UNRECORDED_LIABILITY",
    ]);
  });

  it("reconciles an SAP FBL1N export (DD.MM.YYYY, KR/KG, EU trailing minus, no original column)", () => {
    const statementCsv = [
      "ref,date,type,amount,currency,po",
      '88214,03.06.2026,KR,"4.820,00",EUR,45012',
      '1147,24.06.2026,KG,"2.760,00-",EUR,',
      '88802,15.07.2026,RE,"15.780,00",EUR,45140',
    ].join("\n");

    // SAP FBL1N open-items export has no separate "original" column — only open/local-currency amount
    const sapFbl1nLedgerCsv = [
      "ref,supplier,date,type,open,currency,po",
      '88214,MERIDIAN IND SUPPLIES,05.06.2026,KR,"4.820,00",EUR,45012',
    ].join("\n");

    const stmt = loadStatementCsv(statementCsv);
    const ledger = loadLedgerCsv(sapFbl1nLedgerCsv);
    expect(ledger[0]?.original_amount).toBe(482000);
    expect(ledger[0]?.doc_type).toBe("INV");
    expect(stmt[1]?.doc_type).toBe("CRN");
    expect(stmt[1]?.amount).toBe(-276000);

    const result = reconcile(stmt, ledger, "MERIDIAN IND SUPPLIES", "2026-07-31");
    expect(result.bridge.ties_out).toBe(true);
    expect(result.findings.map((f) => f.type).sort()).toEqual([
      "UNCLAIMED_CREDIT",
      "UNRECORDED_LIABILITY",
    ]);
  });

  it("normalizes credit-normal SAP FBL1N ledgers (negative KR invoices, positive KG credits)", () => {
    const stmt = loadStatementCsv(
      [
        "ref,date,type,amount,currency",
        '88214,03.06.2026,INV,"4.820,00",EUR',
        '1147,24.06.2026,CRN,"2.760,00-",EUR',
      ].join("\n"),
    );
    const ledger = loadLedgerCsv(
      [
        "ref,supplier,date,type,open,currency",
        '88214,MERIDIAN IND SUPPLIES,05.06.2026,KR,"4.820,00-",EUR',
        '1147,MERIDIAN IND SUPPLIES,25.06.2026,KG,"2.760,00",EUR',
      ].join("\n"),
    );
    const result = reconcile(stmt, ledger, "MERIDIAN IND SUPPLIES", "2026-07-31");
    expect(result.bridge.ties_out).toBe(true);
    expect(result.findings).toEqual([]);
  });

  it("keeps DD/MM/YYYY consistent across ambiguous dates in a day-first export", () => {
    const stmt = loadStatementCsv(
      [
        "ref,date,type,amount",
        "88214,07/06/2026,INV,100.00",
        "88215,30/06/2026,INV,200.00",
      ].join("\n"),
    );
    expect(stmt[0]?.doc_date).toBe("2026-06-07");
    expect(stmt[1]?.doc_date).toBe("2026-06-30");
  });

  it("preserves EUR currency when encoded only in the amount cell (€100,00)", () => {
    const stmt = loadStatementCsv(
      ["ref,date,type,amount", '88214,03.06.2026,INV,"€100,00"'].join("\n"),
    );
    const ledger = loadLedgerCsv(
      ["ref,supplier,date,type,open,currency", "88214,MERIDIAN,03.06.2026,INV,100.00,EUR"].join(
        "\n",
      ),
    );
    expect(stmt[0]?.currency).toBe("EUR");
    const result = reconcile(stmt, ledger, "MERIDIAN", "2026-06-30");
    expect(result.findings).toEqual([]);
  });

  it("does not flip signs on an overpaid standard invoice in the ledger", () => {
    const stmt = loadStatementCsv(
      ["ref,date,type,amount,currency", "88214,2026-06-03,INV,100.00,USD"].join("\n"),
    );
    const ledger = loadLedgerCsv(
      ["ref,supplier,date,type,original,open,currency", "88214,MERIDIAN,2026-06-03,INV,100.00,-100.00,USD"].join(
        "\n",
      ),
    );
    expect(ledger[0]?.open_amount).toBe(-10000);
    const result = reconcile(stmt, ledger, "MERIDIAN", "2026-06-30");
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it("handles mixed unambiguous slash dates without rejecting the file", () => {
    const stmt = loadStatementCsv(
      [
        "ref,date,type,amount",
        "88214,30/06/2026,INV,100.00",
        "88215,06/29/2026,INV,200.00",
      ].join("\n"),
    );
    expect(stmt[0]?.doc_date).toBe("2026-06-30");
    expect(stmt[1]?.doc_date).toBe("2026-06-29");
  });
});
