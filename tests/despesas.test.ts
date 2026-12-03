import { describe, expect, it } from "vitest";
import { despesasNoPeriodo, diasNoMes, type Despesa } from "@/lib/despesas";

const aluguel: Despesa = { tipo: "fixa", valorCentavos: 300000, data: "2026-10-01", fim: null };
const gas: Despesa = { tipo: "variavel", valorCentavos: 12000, data: "2026-12-05", fim: null };

describe("despesas no período", () => {
  it("mês inteiro: aluguel cheio + variáveis do mês", () => {
    expect(despesasNoPeriodo([aluguel, gas], "2026-12-01", "2027-01-01")).toMatchObject({ variaveis: 12000, fixas: 300000, total: 312000 });
  });
  it("um dia de dezembro: 1/31 do aluguel, sem o gás de outro dia", () => {
    expect(despesasNoPeriodo([aluguel, gas], "2026-12-02", "2026-12-03").total).toBe(Math.round(300000 / 31));
  });
  it("ano inteiro conta só os meses em que a fixa estava ativa", () => {
    expect(despesasNoPeriodo([aluguel], "2026-01-01", "2027-01-01").fixas).toBe(300000 * 3);
  });
  it("fixa encerrada para de contar depois do mês de fim", () => {
    const encerrada = { ...aluguel, fim: "2026-11-15" };
    expect(despesasNoPeriodo([encerrada], "2026-12-01", "2027-01-01").total).toBe(0);
    expect(despesasNoPeriodo([encerrada], "2026-11-01", "2026-12-01").total).toBe(300000);
  });
  it("dias no mês, inclusive fevereiro bissexto", () => {
    expect(diasNoMes("2028-02-10")).toBe(29);
    expect(diasNoMes("2026-02-10")).toBe(28);
  });
});

describe("despesas por categoria", () => {
  it("soma fixas e variáveis por categoria, da maior para a menor", () => {
    const r = despesasNoPeriodo(
      [
        { tipo: "fixa", valorCentavos: 300000, data: "2026-11-01", fim: null, categoria: "Aluguel" },
        { tipo: "variavel", valorCentavos: 13000, data: "2026-11-10", fim: null, categoria: "Gás" },
        { tipo: "variavel", valorCentavos: 5000, data: "2026-11-11", fim: null },
      ],
      "2026-11-01",
      "2026-12-01",
    );
    expect(r.porCategoria).toEqual([
      { categoria: "Aluguel", valor: 300000 },
      { categoria: "Gás", valor: 13000 },
      { categoria: "Outros", valor: 5000 },
    ]);
  });
});
