"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { lerQuantidade, paraUnidadeBase } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";

const esquema = z.object({
  id: z.uuid().nullable(),
  nome: z.string().trim().min(1, "Dê um nome para a receita, ex.: Molho da casa.").max(80, "Nome muito longo."),
  rendimento: z.string(),
  unidade: z.enum(["kg", "g", "L", "ml", "un"], { message: "Escolha a unidade do rendimento." }),
  itens: z.array(z.object({ ingrediente_id: z.uuid(), quantidade: z.number().positive() })).max(60),
});

export async function salvarPreparo(dados: z.input<typeof esquema>): Promise<{ erro?: string; ok?: string }> {
  const v = esquema.safeParse(dados);
  if (!v.success) return { erro: v.error.issues[0].message };
  if (v.data.itens.length === 0) return { erro: "Coloque pelo menos um insumo na receita." };
  const rendimento = lerQuantidade(v.data.rendimento);
  if (rendimento === null) return { erro: "Informe quanto a receita rende, ex.: 2 kg." };
  const base = paraUnidadeBase(rendimento, v.data.unidade);
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.rpc("salvar_preparo", {
    p_negocio_id: negocio.id,
    p_id: v.data.id as string, // null = receita nova
    p_nome: v.data.nome,
    p_unidade_base: base.unidadeBase,
    p_rendimento: base.quantidade,
    p_itens: v.data.itens,
  });
  if (error) {
    if (error.code === "23505") return { erro: "Já existe um insumo ou receita com esse nome." };
    return { erro: "Não foi possível salvar. Tente de novo." };
  }
  revalidatePath("/", "layout");
  if (v.data.id) redirect("/insumos/preparos");
  return { ok: `${v.data.nome} salva.` };
}

export async function excluirPreparo(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("ingredientes").delete().eq("id", id.data).eq("negocio_id", negocio.id).eq("eh_preparo", true);
  revalidatePath("/", "layout");
  if (error?.code === "23503") redirect(`/insumos/preparos/${id.data}?erro=em-uso`);
  redirect("/insumos/preparos");
}
