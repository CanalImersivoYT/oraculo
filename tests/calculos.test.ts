import { describe, expect, it } from "vitest";
import { formatarMoeda } from "@/lib/formato";
import {
  custoPorUnidadeBase,
  custoProduto,
  precoParaMargem,
  resultadoVenda,
  custoReferencia,
  lerQuantidade,
  paraUnidadeBase,
  paraUnidadeExibicao,
  reaisParaCentavos,
} from "@/lib/calculos";

describe("reaisParaCentavos", () => {
  it.each([
    ["12,50", 1250],
    ["12,5", 1250],
    ["7", 700],
    ["R$ 7,99", 799],
    ["1.234,56", 123456],
    ["1.234", 123400],
    ["12.50", 1250],
    ["0,10", 10],
  ])("%s -> %i", (texto, esperado) => expect(reaisParaCentavos(texto)).toBe(esperado));

  it.each(["", "abc", "12,345", "-5", "1,2,3"])("rejeita %s", (t) => expect(reaisParaCentavos(t)).toBeNull());
});

describe("lerQuantidade", () => {
  it("aceita vírgula e ponto", () => {
    expect(lerQuantidade("1,5")).toBe(1.5);
    expect(lerQuantidade("500")).toBe(500);
  });
  it("rejeita zero e texto", () => {
    expect(lerQuantidade("0")).toBeNull();
    expect(lerQuantidade("x")).toBeNull();
  });
});

describe("unidades", () => {
  it("converte kg e L para g e ml", () => {
    expect(paraUnidadeBase(2, "kg")).toEqual({ unidadeBase: "g", quantidade: 2000 });
    expect(paraUnidadeBase(1.5, "L")).toEqual({ unidadeBase: "ml", quantidade: 1500 });
    expect(paraUnidadeBase(30, "un")).toEqual({ unidadeBase: "un", quantidade: 30 });
  });
  it("mostra de volta na unidade legível", () => {
    expect(paraUnidadeExibicao(2000, "g")).toEqual({ quantidade: 2, unidade: "kg" });
    expect(paraUnidadeExibicao(500, "g")).toEqual({ quantidade: 500, unidade: "g" });
  });
});

describe("custo", () => {
  it("pão: R$ 12,00 o pacote de 6 -> R$ 2,00 a unidade", () => {
    expect(custoPorUnidadeBase(1200, 6)).toBe(200);
  });
  it("carne: R$ 45,00 por 1 kg -> 4,5 centavos o grama e R$ 45 o kg", () => {
    expect(custoPorUnidadeBase(4500, 1000)).toBe(4.5);
    expect(custoReferencia(4500, 1000, "g")).toEqual({ centavos: 4500, unidade: "kg" });
  });
});

const ifood = { nome: "iFood", taxaPercentual: 27, taxaFixaCentavos: 0 };
const balcao = { nome: "Balcão", taxaPercentual: 0, taxaFixaCentavos: 0 };

describe("ficha técnica", () => {
  it("X-burguer: 150 g de carne a R$ 45/kg + 1 pão a R$ 2 + 30 g de queijo a R$ 49/kg = R$ 10,22", () => {
    const custo = custoProduto([
      { quantidade: 150, precoCompraCentavos: 4500, quantidadeCompra: 1000 },
      { quantidade: 1, precoCompraCentavos: 1200, quantidadeCompra: 6 },
      { quantidade: 30, precoCompraCentavos: 2450, quantidadeCompra: 500 },
    ]);
    expect(Math.round(custo)).toBe(1022);
  });
  it("ficha vazia custa zero", () => expect(custoProduto([])).toBe(0));
});

describe("resultado da venda", () => {
  it("R$ 30 no iFood com custo R$ 10: taxa 8,10, lucro 11,90, margem 39,7%", () => {
    const r = resultadoVenda(3000, 1000, ifood);
    expect(r.taxa).toBe(810);
    expect(r.lucro).toBe(1190);
    expect(r.margem).toBeCloseTo(39.67, 1);
  });
  it("mostra prejuízo quando a taxa come o lucro", () => {
    expect(resultadoVenda(1200, 1000, ifood).lucro).toBeLessThan(0);
  });
  it("considera taxa fixa por pedido", () => {
    expect(resultadoVenda(2000, 1000, { nome: "Maquininha", taxaPercentual: 0, taxaFixaCentavos: 50 }).lucro).toBe(950);
  });
});

describe("preço pela margem", () => {
  it("custo R$ 10, margem 30% no balcão -> R$ 14,29", () => expect(precoParaMargem(1000, 30, balcao)).toBe(1429));
  it("custo R$ 10, margem 30% no iFood -> R$ 23,26 e confere a margem", () => {
    const preco = precoParaMargem(1000, 30, ifood)!;
    expect(preco).toBe(2326);
    expect(resultadoVenda(preco, 1000, ifood).margem).toBeGreaterThanOrEqual(30);
  });
  it("impossível quando taxa + margem >= 100%", () => expect(precoParaMargem(1000, 73, ifood)).toBeNull());
});


describe("formatarMoeda", () => {
  it("não mostra -R$ 0,00", () => expect(formatarMoeda(-0)).toBe(formatarMoeda(0)));
});

import { custoPor100 } from "../src/lib/calculos";
describe("custoPor100", () => {
  it("mostra o custo a cada 100 g, 100 ml ou por unidade", () => {
    expect(custoPor100(4590, 1000, "g")).toEqual({ centavos: 459, unidade: "100 g" });
    expect(custoPor100(800, 2000, "ml")).toEqual({ centavos: 40, unidade: "100 ml" });
    expect(custoPor100(1200, 10, "un")).toEqual({ centavos: 120, unidade: "un" });
  });
});

import { precoParaLucro, resultadoVenda as rv } from "../src/lib/calculos";
describe("precoParaLucro", () => {
  it("acha o preço que deixa o lucro em reais pedido", () => {
    const ifood = { nome: "iFood", taxaPercentual: 27, taxaFixaCentavos: 0 };
    const p = precoParaLucro(1000, 1000, ifood)!;
    expect(p).toBe(2740);
    expect(rv(p, 1000, ifood).lucro).toBeGreaterThanOrEqual(1000);
    expect(precoParaLucro(500, 200, { nome: "Balcão", taxaPercentual: 0, taxaFixaCentavos: 100 })).toBe(800);
  });
});

import { compararCustos } from "../src/lib/custos";
describe("compararCustos", () => {
  it("avisa só os produtos que ficaram mais caros e sugere preço para manter o lucro", () => {
    const antes = new Map([
      ["a", { id: "a", nome: "X-Burger", custo: 800, preco: 2500 }],
      ["b", { id: "b", nome: "Suco", custo: 300, preco: 1000 }],
    ]);
    const depois = new Map([
      ["a", { id: "a", nome: "X-Burger", custo: 950, preco: 2500 }],
      ["b", { id: "b", nome: "Suco", custo: 300, preco: 1000 }],
    ]);
    expect(compararCustos(antes, depois)).toEqual([{ nome: "X-Burger", custoAntes: 800, custoAgora: 950, preco: 2500, precoSugerido: 2650 }]);
  });
});
