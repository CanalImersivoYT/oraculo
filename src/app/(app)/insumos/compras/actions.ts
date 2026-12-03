"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { lerQuantidade, paraUnidadeBase, reaisParaCentavos } from "@/lib/calculos";
import { compararCustos, custosDosProdutos, type AlertaCusto } from "@/lib/custos";
import { obterNegocio } from "@/lib/negocio";

const esquema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
  fornecedor: z.string().trim().max(80, "Nome do fornecedor muito longo."),
  itens: z
    .array(
      z.object({
        ingredienteId: z.uuid("Escolha o insumo."),
        quantidade: z.string().max(20),
        unidade: z.enum(["kg", "g", "L", "ml", "un"]),
        preco: z.string().max(20),
      }),
    )
    .min(1, "Adicione pelo menos um item.")
    .max(100),
});

export type DadosCompra = z.input<typeof esquema>;

export async function registrarCompra(dados: DadosCompra): Promise<{ erro?: string; ok?: boolean; alertas?: AlertaCusto[] }> {
  const v = esquema.safeParse(dados);
  if (!v.success) return { erro: v.error.issues[0].message };
  const { supabase, negocio } = await obterNegocio();

  const ids = [...new Set(v.data.itens.map((i) => i.ingredienteId))];
  const { data: ings } = await supabase.from("ingredientes").select("id, nome, unidade_base").eq("negocio_id", negocio.id).eq("eh_preparo", false).in("id", ids);
  const porId = new Map((ings ?? []).map((i) => [i.id, i]));

  const itens = [];
  for (const i of v.data.itens) {
    const ing = porId.get(i.ingredienteId);
    if (!ing) return { erro: "Insumo não encontrado." };
    const q = lerQuantidade(i.quantidade);
    if (q === null) return { erro: `Quantidade de ${ing.nome} inválida. Use números, como 2 ou 0,5.` };
    const p = reaisParaCentavos(i.preco);
    if (p === null) return { erro: `Preço de ${ing.nome} inválido. Use o formato 12,50.` };
    const base = paraUnidadeBase(q, i.unidade);
    if (base.unidadeBase !== ing.unidade_base) return { erro: `A unidade de ${ing.nome} não combina com o cadastro.` };
    itens.push({ ingrediente_id: ing.id, quantidade: base.quantidade, preco_centavos: p });
  }

  const antes = await custosDosProdutos(supabase, negocio.id);
  const { error } = await supabase.rpc("registrar_compra", {
    p_negocio_id: negocio.id,
    p_data: v.data.data,
    p_fornecedor: v.data.fornecedor,
    p_itens: itens,
  });
  if (error) return { erro: "Não foi possível registrar a compra. Tente de novo." };
  // Alerta: quais produtos ficaram mais caros por causa desta compra.
  const alertas = compararCustos(antes, await custosDosProdutos(supabase, negocio.id));
  revalidatePath("/", "layout");
  return { ok: true, alertas };
}

export async function excluirCompra(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.rpc("excluir_compra", { p_negocio_id: negocio.id, p_compra_id: id.data });
  revalidatePath("/", "layout");
}
