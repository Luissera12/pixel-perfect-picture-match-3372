import { describe, expect, it } from "vitest";

import { getFunnelSummary, moveOpportunityToStage, type Opportunity } from "@/lib/funnel";

function opportunity(status: Opportunity["status"], value = 1000): Opportunity {
  return {
    id: `test-${status}`,
    funnelId: "main",
    contact: "Contato teste",
    owner: "Ana Souza",
    stageId: "entrada",
    status,
    contactWindow: "active",
    estimatedValue: value,
    probability: 50,
    confirmedValue: status === "won" ? value : 0,
    updatedAt: "2026-12-17",
    listing: "Anúncio teste",
    payments: [],
    receipts: [],
    activities: [],
    history: [],
    conversations: [],
  };
}

describe("Regras do funil comercial", () => {
  it("calcula conversão como ganhas dividido por ganhas mais perdidas", () => {
    const summary = getFunnelSummary([opportunity("won"), opportunity("won"), opportunity("lost"), opportunity("open")]);
    expect(summary.conversionRate).toBeCloseTo(66.6667, 3);
  });

  it("retorna conversão vazia como zero sem dividir por zero", () => {
    expect(getFunnelSummary([opportunity("open")]).conversionRate).toBe(0);
    expect(getFunnelSummary([]).conversionRate).toBe(0);
  });

  it("mover etapa não confirma venda nem altera a situação comercial", () => {
    const original = opportunity("open", 25000);
    const moved = moveOpportunityToStage(original, "negociacao", "Negociação");
    expect(moved.stageId).toBe("negociacao");
    expect(moved.status).toBe("open");
    expect(moved.confirmedValue).toBe(0);
    expect(moved.payments).toEqual([]);
  });
});
