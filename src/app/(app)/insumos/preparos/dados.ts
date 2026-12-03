import type { UnidadeBase } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";
import type { InsumoOpcao } from "./editor-preparo";

/** Insumos comuns (não receitas) que podem entrar numa receita base. */
export async function insumosComuns(): Promise<InsumoOpcao[]> {
  const { supabase, negocio } = await obterNegocio();
  const { data } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos")
    .eq("negocio_id", negocio.id)
    .eq("eh_preparo", false)
    .order("nome");
  return (data ?? []).map((i) => ({
    id: i.id,
    nome: i.nome,
    unidadeBase: i.unidade_base as UnidadeBase,
    quantidadeCompra: Number(i.quantidade_compra),
    precoCompraCentavos: i.preco_compra_centavos,
  }));
}
