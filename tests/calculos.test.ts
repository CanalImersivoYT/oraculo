import { describe, expect, it } from "vitest";
import {
  custoPorUnidadeBase,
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
