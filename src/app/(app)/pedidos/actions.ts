"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reaisParaCentavos } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";

export type ResultadoPedido = { erro?: string; ok?: boolean; id?: string };

const esquema = z.object({
  canalId: z.uuid("Escolha o canal de venda."),
  dataLocal: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/, "Data e hora inválidas.")
    .optional(),
  desconto: z.string().max(20),
  entrega: z.string().max(20).optional(),
  observacao: z.string().trim().max(200, "Observação muito longa."),
  itens: z
    .array(
      z.object({
        produtoId: z.uuid(),
        quantidade: z.number().int().min(1).max(999),
        preco: z.string().max(20).optional(),
      }),
    )
    .min(1, "Adicione pelo menos um produto.")
    .max(100),
});

export type DadosPedido = z.input<typeof esquema>;

export async function registrarPedido(dados: DadosPedido): Promise<ResultadoPedido> {
  const v = esquema.safeParse(dados);
  if (!v.success) return { erro: v.error.issues[0].message };
  const desconto = v.data.desconto.trim() === "" ? 0 : reaisParaCentavos(v.data.desconto);
  if (desconto === null) return { erro: "Desconto inválido. Use o formato 5,00." };
  const entrega = !v.data.entrega || v.data.entrega.trim() === "" ? 0 : reaisParaCentavos(v.data.entrega);
  if (entrega === null) return { erro: "Custo de entrega inválido. Use o formato 6,00." };

  const itens = [];
  for (const i of v.data.itens) {
    let preco: number | null = null;
    if (i.preco && i.preco.trim() !== "") {
      preco = reaisParaCentavos(i.preco);
      if (preco === null) return { erro: "Preço de um item está inválido." };
    }
    itens.push({ produto_id: i.produtoId, quantidade: i.quantidade, preco_centavos: preco });
  }

  const { supabase, negocio } = await obterNegocio();
  const { data: id, error } = await supabase.rpc("registrar_pedido", {
    p_negocio_id: negocio.id,
    p_canal_id: v.data.canalId,
    p_data_local: v.data.dataLocal ?? "",
    p_desconto_centavos: desconto,
    p_observacao: v.data.observacao,
    p_itens: itens,
    p_entrega_centavos: entrega,
  });
  if (error) return { erro: "Não foi possível registrar o pedido. Tente de novo." };
  revalidatePath("/", "layout");
  return { ok: true, id: id ?? undefined };
}

export async function excluirPedido(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("pedidos").delete().eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
}

/** Botão "Desfazer" logo depois de registrar. */
export async function desfazerPedido(id: string): Promise<{ erro?: string }> {
  const v = z.uuid().safeParse(id);
  if (!v.success) return { erro: "Pedido inválido." };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("pedidos").delete().eq("id", v.data).eq("negocio_id", negocio.id);
  if (error) return { erro: "Não foi possível desfazer." };
  revalidatePath("/", "layout");
  return {};
}
