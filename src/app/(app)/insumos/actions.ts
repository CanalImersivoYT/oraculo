"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { lerQuantidade, paraUnidadeBase, reaisParaCentavos } from "@/lib/calculos";
import { hojeNoFuso } from "@/lib/datas";
import { obterNegocio } from "@/lib/negocio";

export type EstadoIngrediente = { erro?: string; ok?: string; valores?: Record<string, string> };

const esquema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  nome: z.string().trim().min(1, "Informe o nome do insumo.").max(80, "Nome muito longo."),
  quantidade: z.string(),
  unidade: z.enum(["kg", "g", "L", "ml", "un"], { message: "Escolha a unidade." }),
  preco: z.string(),
});

export async function salvarIngrediente(_: EstadoIngrediente, form: FormData): Promise<EstadoIngrediente> {
  const valores = Object.fromEntries([...form].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const falha = (erro: string) => ({ erro, valores });

  const dados = esquema.safeParse(valores);
  if (!dados.success) return falha(dados.error.issues[0].message);
  const quantidade = lerQuantidade(dados.data.quantidade);
  if (quantidade === null) return falha("Quantidade inválida. Use números, como 1 ou 0,5.");
  const preco = reaisParaCentavos(dados.data.preco);
  if (preco === null) return falha("Preço inválido. Use o formato 12,50.");

  const base = paraUnidadeBase(quantidade, dados.data.unidade);
  const { supabase, negocio } = await obterNegocio();
  const linha = {
    nome: dados.data.nome,
    unidade_base: base.unidadeBase,
    quantidade_compra: base.quantidade,
    preco_compra_centavos: preco,
    atualizado_em: new Date().toISOString(),
  };

  const { data: salvo, error } = dados.data.id
    ? await supabase.from("ingredientes").update(linha).eq("id", dados.data.id).eq("negocio_id", negocio.id).select("id").maybeSingle()
    : await supabase.from("ingredientes").insert({ ...linha, negocio_id: negocio.id }).select("id").single();

  if (error) {
    if (error.code === "23505") return falha("Já existe um insumo com esse nome.");
    return falha("Não foi possível salvar. Tente de novo.");
  }
  // Ingrediente novo: o preço informado vira a primeira compra do histórico.
  if (!dados.data.id && salvo) {
    await supabase.rpc("registrar_compra", {
      p_negocio_id: negocio.id,
      p_data: hojeNoFuso(negocio.fuso),
      p_fornecedor: "",
      p_itens: [{ ingrediente_id: salvo.id, quantidade: base.quantidade, preco_centavos: preco }],
    });
  }
  revalidatePath("/", "layout");
  if (dados.data.id) redirect("/insumos");
  return { ok: `${dados.data.nome} salvo.` };
}

export async function excluirIngrediente(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("ingredientes").delete().eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
  if (error?.code === "23503") redirect(`/insumos/${id.data}?erro=em-uso`);
  redirect("/insumos");
}

/** Cria um insumo sem sair da tela do produto. Devolve os dados para já usar na ficha. */
export async function criarInsumoRapido(dados: { nome: string; quantidade: string; unidade: string; preco: string }): Promise<
  { erro: string } | { insumo: { id: string; nome: string; unidadeBase: "g" | "ml" | "un"; quantidadeCompra: number; precoCompraCentavos: number; ehPreparo: boolean } }
> {
  const v = esquema.safeParse({ ...dados, id: "" });
  if (!v.success) return { erro: v.error.issues[0].message };
  const quantidade = lerQuantidade(v.data.quantidade);
  if (quantidade === null) return { erro: "Quantidade inválida. Use números, como 1 ou 0,5." };
  const preco = reaisParaCentavos(v.data.preco);
  if (preco === null) return { erro: "Preço inválido. Use o formato 12,50." };
  const base = paraUnidadeBase(quantidade, v.data.unidade);
  const { supabase, negocio } = await obterNegocio();
  const { data, error } = await supabase
    .from("ingredientes")
    .insert({ negocio_id: negocio.id, nome: v.data.nome, unidade_base: base.unidadeBase, quantidade_compra: base.quantidade, preco_compra_centavos: preco })
    .select("id")
    .single();
  if (error || !data) return { erro: error?.code === "23505" ? "Já existe um insumo com esse nome." : "Não foi possível criar. Tente de novo." };
  await supabase.rpc("registrar_compra", {
    p_negocio_id: negocio.id,
    p_data: hojeNoFuso(negocio.fuso),
    p_fornecedor: "",
    p_itens: [{ ingrediente_id: data.id, quantidade: base.quantidade, preco_centavos: preco }],
  });
  return { insumo: { id: data.id, nome: v.data.nome, unidadeBase: base.unidadeBase, quantidadeCompra: base.quantidade, precoCompraCentavos: preco, ehPreparo: false } };
}

/** Remove direto da lista (botão X). Insumos e receitas base usam a mesma tabela. */
export async function removerDaLista(id: string): Promise<{ erro?: string }> {
  const v = z.uuid().safeParse(id);
  if (!v.success) return { erro: "Item inválido." };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("ingredientes").delete().eq("id", v.data).eq("negocio_id", negocio.id);
  if (error?.code === "23503") return { erro: "Está em algum produto ou receita base. Tire de lá antes." };
  if (error) return { erro: "Não foi possível remover. Tente de novo." };
  revalidatePath("/", "layout");
  return {};
}
