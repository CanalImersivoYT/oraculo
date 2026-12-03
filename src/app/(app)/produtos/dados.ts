import type { Canal, UnidadeBase } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";

export type IngredienteOpcao = {
  id: string;
  nome: string;
  unidadeBase: UnidadeBase;
  quantidadeCompra: number;
  precoCompraCentavos: number;
  ehPreparo: boolean;
};

/** Ingredientes e canais ativos do negócio, no formato usado pelas contas. */
export async function carregarBase() {
  const { supabase, negocio } = await obterNegocio();
  const [ing, can] = await Promise.all([
    supabase
      .from("ingredientes")
      .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos, eh_preparo")
      .eq("negocio_id", negocio.id)
      .order("nome"),
    supabase
      .from("canais")
      .select("nome, taxa_percentual, taxa_fixa_centavos")
      .eq("negocio_id", negocio.id)
      .eq("ativo", true)
      .order("criado_em"),
  ]);
  const ingredientes: IngredienteOpcao[] = (ing.data ?? []).map((i) => ({
    id: i.id,
    nome: i.nome,
    unidadeBase: i.unidade_base as UnidadeBase,
    quantidadeCompra: Number(i.quantidade_compra),
    precoCompraCentavos: i.preco_compra_centavos,
    ehPreparo: i.eh_preparo,
  }));
  const canais: Canal[] = (can.data ?? []).map((c) => ({
    nome: c.nome,
    taxaPercentual: Number(c.taxa_percentual),
    taxaFixaCentavos: c.taxa_fixa_centavos,
  }));
  return { supabase, negocio, ingredientes, canais };
}
