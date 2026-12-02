import { describe, expect, it } from "vitest";
import { agruparDias, calcularPeriodo } from "@/lib/periodo";

describe("períodos", () => {
  it("semana vai de segunda a domingo (02/12/2026 é quarta)", () => {
    const p = calcularPeriodo("semana", "2026-12-02");
    expect([p.inicio, p.fim]).toEqual(["2026-11-30", "2026-12-07"]);
    expect(p.grupos.map((g) => g.rotulo)).toEqual(["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]);
    expect(p.rotulo).toBe("30/nov a 6/dez");
  });
  it("mês tem um grupo por dia e navega para os vizinhos", () => {
    const p = calcularPeriodo("mes", "2026-12-02");
    expect([p.inicio, p.fim, p.anterior, p.proximo]).toEqual(["2026-12-01", "2027-01-01", "2026-11-01", "2027-01-01"]);
    expect(p.grupos).toHaveLength(31);
    expect(p.rotulo).toBe("dezembro de 2026");
  });
  it("ano agrupa por mês", () => {
    const p = calcularPeriodo("ano", "2026-12-02");
    expect(p.grupos).toHaveLength(12);
    expect(p.grupos[11]).toMatchObject({ rotulo: "dez", inicio: "2026-12-01", fim: "2027-01-01" });
  });
  it("dia não tem gráfico", () => {
    expect(calcularPeriodo("dia", "2026-12-02")).toMatchObject({ inicio: "2026-12-02", fim: "2026-12-03", grupos: [] });
  });
  it("soma os dias dentro de cada mês do ano", () => {
    const p = calcularPeriodo("ano", "2026-01-01");
    const r = agruparDias(
      [{ dia: "2026-03-01", faturamento: 100 }, { dia: "2026-03-31", faturamento: 50 }, { dia: "2026-04-01", faturamento: 7 }],
      p.grupos,
      ["faturamento"],
    );
    expect(r[2].faturamento).toBe(150);
    expect(r[3].faturamento).toBe(7);
  });
});
