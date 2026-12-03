"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { lerQuantidade, paraUnidadeBase, reaisParaCentavos } from "@/lib/calculos";
import { hojeNoFuso } from "@/lib/datas";
import { obterNegocio } from "@/lib/negocio";

const esquema = z.object({
  insumos: z
    .array(z.object({ nome: z.string().trim().min(1).max(80), quantidade: z.string(), unidade: z.enum(["kg", "g", "L", "ml", "un"]), preco: z.string() }))
    .max(40),
  produto: z
    .object({
      nome: z.string().trim().min(1, "Dê um nome para o produto.").max(80),
      preco: z.string(),
      itens: z.array(z.object({ insumo: z.string().trim().min(1).max(80), quantidade: z.number().positive() })).max(40),
    })
    .nullable(),
});

const chave = (nome: string) => nome.trim().toLowerCase();

/** Salva de uma vez os insumos escolhidos na boas-vindas e o primeiro produto. */
export async function concluirBoasVindas(dados: z.input<typeof esquema>): Promise<{ erro?: string; ok?: boolean }> {
  const v = esquema.safeParse(dados);
  if (!v.success) return { erro: "Confira os campos e tente de novo." };

  const linhas = [];
  for (const i of v.data.insumos) {
    const q = lerQuantidade(i.quantidade);
    const p = reaisParaCentavos(i.preco);
    if (q === null) return { erro: `Quantidade inválida em ${i.nome}.` };
    if (p === null) return { erro: `Preço inválido em ${i.nome}. Use o formato 12,50.` };
    const base = paraUnidadeBase(q, i.unidade);
    linhas.push({ nome: i.nome, unidade_base: base.unidadeBase, quantidade_compra: base.quantidade, preco_compra_centavos: p });
  }

  const { supabase, negocio } = await obterNegocio();
  const { data: existentes } = await supabase.from("ingredientes").select("id, nome").eq("negocio_id", negocio.id);
  const ids = new Map((existentes ?? []).map((e) => [chave(e.nome), e.id]));
  const novas = linhas.filter((l) => !ids.has(chave(l.nome)));

  if (novas.length) {
    const { data: criados, error } = await supabase
      .from("ingredientes")
      .insert(novas.map((l) => ({ ...l, negocio_id: negocio.id })))
      .select("id, nome, quantidade_compra, preco_compra_centavos");
    if (error || !criados) return { erro: "Não foi possível salvar os insumos. Tente de novo." };
    for (const c of criados) ids.set(chave(c.nome), c.id);
    // O preço informado vira a primeira compra do histórico.
    await supabase.rpc("registrar_compra", {
      p_negocio_id: negocio.id,
      p_data: hojeNoFuso(negocio.fuso),
      p_fornecedor: "",
      p_itens: criados.map((c) => ({ ingrediente_id: c.id, quantidade: Number(c.quantidade_compra), preco_centavos: c.preco_compra_centavos })),
    });
  }

  if (v.data.produto) {
    const preco = reaisParaCentavos(v.data.produto.preco);
    if (preco === null) return { erro: "Preço de venda inválido. Use o formato 25,00." };
    const itens = v.data.produto.itens.flatMap((i) => {
      const id = ids.get(chave(i.insumo));
      return id ? [{ ingrediente_id: id, quantidade: i.quantidade }] : [];
    });
    const { error } = await supabase.rpc("salvar_produto", {
      p_negocio_id: negocio.id,
      p_id: null as unknown as string,
      p_nome: v.data.produto.nome,
      p_categoria: "",
      p_preco_centavos: preco,
      p_itens: itens,
    });
    if (error) {
      revalidatePath("/", "layout");
      if (error.code === "23505") return { erro: "Os insumos foram salvos, mas já existe um produto com esse nome. Troque o nome e salve de novo." };
      return { erro: "Os insumos foram salvos, mas o produto não. Tente de novo." };
    }
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
