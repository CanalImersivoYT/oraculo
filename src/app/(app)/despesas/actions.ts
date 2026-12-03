"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { reaisParaCentavos } from "@/lib/calculos";
import { CATEGORIAS } from "@/lib/despesas";
import { obterNegocio } from "@/lib/negocio";

export type EstadoDespesa = { erro?: string; ok?: string; valores?: Record<string, string> };

const esquema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  descricao: z.string().trim().min(1, "Informe a descrição.").max(80, "Descrição muito longa."),
  categoria: z.enum(CATEGORIAS, { message: "Escolha a categoria." }),
  tipo: z.enum(["fixa", "variavel"], { message: "Escolha se é fixa ou variável." }),
  valor: z.string(),
  data: z.string().optional(),
  mesInicio: z.string().optional(),
});

export async function salvarDespesa(_: EstadoDespesa, form: FormData): Promise<EstadoDespesa> {
  const valores = Object.fromEntries([...form].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const falha = (erro: string) => ({ erro, valores });
  const v = esquema.safeParse(valores);
  if (!v.success) return falha(v.error.issues[0].message);
  const valor = reaisParaCentavos(v.data.valor);
  if (!valor) return falha("Valor inválido. Use o formato 150,00.");

  let data: string;
  if (v.data.tipo === "variavel") {
    if (!v.data.data || !/^\d{4}-\d{2}-\d{2}$/.test(v.data.data)) return falha("Informe a data da despesa.");
    data = v.data.data;
  } else {
    if (!v.data.mesInicio || !/^\d{4}-\d{2}$/.test(v.data.mesInicio)) return falha("Informe a partir de qual mês ela vale.");
    data = `${v.data.mesInicio}-01`;
  }

  const { supabase, negocio } = await obterNegocio();
  const linha = { descricao: v.data.descricao, categoria: v.data.categoria, tipo: v.data.tipo, valor_centavos: valor, data };
  const { error } = v.data.id
    ? await supabase.from("despesas").update(linha).eq("id", v.data.id).eq("negocio_id", negocio.id)
    : await supabase.from("despesas").insert({ ...linha, negocio_id: negocio.id });
  if (error) {
    if (error.code === "23514") return falha("O mês de início não pode ser depois do mês em que ela foi encerrada.");
    return falha("Não foi possível salvar. Tente de novo.");
  }
  revalidatePath("/", "layout");
  if (v.data.id) redirect(`/despesas?mes=${data.slice(0, 7)}`);
  return { ok: `${v.data.descricao} salva.`, valores: { tipo: v.data.tipo, data: v.data.data ?? "", mesInicio: v.data.mesInicio ?? "" } };
}

/** Encerra uma fixa: ela conta até o mês informado e para de contar depois. */
export async function encerrarDespesa(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  const mes = z.string().regex(/^\d{4}-\d{2}$/).safeParse(form.get("mes"));
  if (!id.success || !mes.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("despesas").update({ fim: `${mes.data}-01` }).eq("id", id.data).eq("negocio_id", negocio.id).eq("tipo", "fixa");
  revalidatePath("/", "layout");
}

export async function reativarDespesa(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("despesas").update({ fim: null }).eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
  redirect(`/despesas/${id.data}`);
}

export async function excluirDespesa(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("despesas").delete().eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
  redirect("/despesas");
}
