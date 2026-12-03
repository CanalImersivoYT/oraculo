// Contas do produto. Dinheiro sempre em centavos (inteiro).

export type UnidadeBase = "g" | "ml" | "un";
export type UnidadeCompra = "kg" | "g" | "L" | "ml" | "un";

export const UNIDADES_COMPRA: { valor: UnidadeCompra; rotulo: string }[] = [
  { valor: "kg", rotulo: "quilo (kg)" },
  { valor: "g", rotulo: "grama (g)" },
  { valor: "L", rotulo: "litro (L)" },
  { valor: "ml", rotulo: "mililitro (ml)" },
  { valor: "un", rotulo: "unidade (un)" },
];

const CONVERSAO: Record<UnidadeCompra, { base: UnidadeBase; fator: number }> = {
  kg: { base: "g", fator: 1000 },
  g: { base: "g", fator: 1 },
  L: { base: "ml", fator: 1000 },
  ml: { base: "ml", fator: 1 },
  un: { base: "un", fator: 1 },
};

/** Converte a quantidade comprada (ex.: 2 kg) para a unidade base (2000 g). */
export function paraUnidadeBase(quantidade: number, unidade: UnidadeCompra) {
  const { base, fator } = CONVERSAO[unidade];
  return { unidadeBase: base, quantidade: Math.round(quantidade * fator * 1000) / 1000 };
}

/** Escolhe a unidade mais legível para mostrar de volta (2000 g -> 2 kg). */
export function paraUnidadeExibicao(quantidadeBase: number, unidadeBase: UnidadeBase) {
  if (unidadeBase === "g" && quantidadeBase >= 1000) return { quantidade: quantidadeBase / 1000, unidade: "kg" as const };
  if (unidadeBase === "ml" && quantidadeBase >= 1000) return { quantidade: quantidadeBase / 1000, unidade: "L" as const };
  return { quantidade: quantidadeBase, unidade: unidadeBase };
}

/** Custo de 1 g, 1 ml ou 1 un, em centavos (pode ter fração). */
export function custoPorUnidadeBase(precoCentavos: number, quantidadeBase: number) {
  if (quantidadeBase <= 0) return 0;
  return precoCentavos / quantidadeBase;
}

/** Custo de referência para exibir: por kg, por L ou por unidade, em centavos. */
export function custoReferencia(precoCentavos: number, quantidadeBase: number, unidadeBase: UnidadeBase) {
  const porBase = custoPorUnidadeBase(precoCentavos, quantidadeBase);
  if (unidadeBase === "g") return { centavos: porBase * 1000, unidade: "kg" };
  if (unidadeBase === "ml") return { centavos: porBase * 1000, unidade: "L" };
  return { centavos: porBase, unidade: "un" };
}

/** Lê um valor digitado em reais ("12,50", "1.234,5", "R$ 7") e devolve centavos. null se inválido. */
export function reaisParaCentavos(texto: string): number | null {
  const limpo = texto.replace(/R\$|\s/g, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(limpo)) return null;
  let normal = limpo;
  if (limpo.includes(",")) normal = limpo.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) normal = limpo.replace(/\./g, "");
  return Math.round(Number(normal) * 100);
}

/** Lê uma quantidade digitada ("1,5", "500"). null se inválida ou não positiva. */
export function lerQuantidade(texto: string): number | null {
  const limpo = texto.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,3})?$/.test(limpo)) return null;
  const n = Number(limpo);
  return n > 0 ? n : null;
}

// ---------- Ficha técnica e preço ----------

export type ItemFicha = { quantidade: number; precoCompraCentavos: number; quantidadeCompra: number };
export type Canal = { nome: string; taxaPercentual: number; taxaFixaCentavos: number };

/** Custo do produto em centavos (com fração; arredonde só para exibir). */
export function custoProduto(itens: ItemFicha[]) {
  return itens.reduce((soma, i) => soma + i.quantidade * custoPorUnidadeBase(i.precoCompraCentavos, i.quantidadeCompra), 0);
}

/** Custo do produto: a ficha manda; sem ficha, vale o custo rápido digitado. */
export function custoComFallback(itens: ItemFicha[], custoManualCentavos: number | null) {
  return itens.length > 0 ? custoProduto(itens) : (custoManualCentavos ?? 0);
}

/** O que sobra de uma venda num canal: taxa, lucro e margem (% sobre o preço). */
export function resultadoVenda(precoCentavos: number, custoCentavos: number, canal: Canal) {
  const taxa = (precoCentavos * canal.taxaPercentual) / 100 + canal.taxaFixaCentavos;
  const lucro = precoCentavos - custoCentavos - taxa;
  const margem = precoCentavos > 0 ? (lucro / precoCentavos) * 100 : 0;
  return { taxa, lucro, margem };
}

/**
 * Preço que deixa a margem desejada (% sobre o preço) depois do custo e da taxa do canal.
 * preço = (custo + taxa fixa) / (1 - taxa% - margem%). Arredonda para cima no centavo.
 * null quando a margem é impossível (taxa + margem >= 100%).
 */
export function precoParaMargem(custoCentavos: number, margemPercentual: number, canal: Canal) {
  const divisor = 1 - canal.taxaPercentual / 100 - margemPercentual / 100;
  if (divisor <= 0) return null;
  return Math.ceil((custoCentavos + canal.taxaFixaCentavos) / divisor - 1e-9);
}

/** Custo a cada 100 g ou 100 ml (por unidade quando é "un"), em centavos. */
export function custoPor100(precoCentavos: number, quantidadeBase: number, unidadeBase: UnidadeBase) {
  const porBase = custoPorUnidadeBase(precoCentavos, quantidadeBase);
  if (unidadeBase === "un") return { centavos: porBase, unidade: "un" };
  return { centavos: porBase * 100, unidade: `100 ${unidadeBase}` };
}

/**
 * Preço que deixa um lucro em reais por venda depois do custo e da taxa do canal.
 * preço = (custo + taxa fixa + lucro) / (1 - taxa%). Arredonda para cima no centavo.
 */
export function precoParaLucro(custoCentavos: number, lucroCentavos: number, canal: Canal) {
  const divisor = 1 - canal.taxaPercentual / 100;
  if (divisor <= 0) return null;
  return Math.ceil((custoCentavos + canal.taxaFixaCentavos + lucroCentavos) / divisor - 1e-9);
}
