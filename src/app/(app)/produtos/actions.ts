"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { reaisParaCentavos } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";

export type EstadoProduto = { erro?: string };

const esquema = z.object({
  id: z.uuid().nullable(),
  nome: z.string().trim().min(1, "Informe o nome do produto.").max(80, "Nome muito longo."),
  categoria: z.string().trim().max(40, "Categoria muito longa."),
  preco: z.string(),
  custoManual: z.string().max(20).optional(),
  itens: z
    .array(z.object({ ingrediente_id: z.uuid("Escolha o insumo em todas as linhas."), quantidade: z.number().positive("Informe a quantidade de cada insumo.") }))
    .max(60),
});

export type DadosProduto = z.input<typeof esquema>;

export async function salvarProduto(dados: DadosProduto): Promise<EstadoProduto> {
  const v = esquema.safeParse(dados);
  if (!v.success) return { erro: v.error.issues[0].message };
  const preco = v.data.preco.trim() === "" ? 0 : reaisParaCentavos(v.data.preco);
  if (preco === null) return { erro: "Preço de venda inválido. Use o formato 29,90." };
  let custoManual: number | null = null;
  if (v.data.itens.length === 0 && v.data.custoManual?.trim()) {
    custoManual = reaisParaCentavos(v.data.custoManual);
    if (custoManual === null) return { erro: "Custo inválido. Use o formato 8,50." };
  }
  const ids = v.data.itens.map((i) => i.ingrediente_id);
  if (new Set(ids).size !== ids.length) return { erro: "Um insumo aparece duas vezes. Junte as quantidades numa linha só." };

  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.rpc("salvar_produto", {
    p_negocio_id: negocio.id,
    p_id: v.data.id as string, // null cria um produto novo (o gerador de tipos não marca como opcional)
    p_nome: v.data.nome,
    p_categoria: v.data.categoria,
    p_preco_centavos: preco,
    p_itens: v.data.itens,
    p_custo_manual_centavos: custoManual as number, // null = sem custo rápido
  });
  if (error) {
    if (error.code === "23505") return { erro: "Já existe um produto com esse nome." };
    return { erro: "Não foi possível salvar. Tente de novo." };
  }
  revalidatePath("/", "layout");
  redirect("/produtos");
}

export async function excluirProduto(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("produtos").delete().eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
  redirect("/produtos");
}
