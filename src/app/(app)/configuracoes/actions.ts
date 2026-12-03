"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reaisParaCentavos } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";

export type Estado = { erro?: string; ok?: string };

export async function salvarNegocio(_: Estado, form: FormData): Promise<Estado> {
  const nome = z.string().trim().min(2, "Informe o nome do negócio.").max(120).safeParse(form.get("nome"));
  if (!nome.success) return { erro: nome.error.issues[0].message };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("negocios").update({ nome: nome.data }).eq("id", negocio.id);
  if (error) return { erro: "Não foi possível salvar." };
  revalidatePath("/", "layout");
  return { ok: "Nome salvo." };
}

const esquemaCanal = z.object({
  id: z.uuid().optional().or(z.literal("")),
  nome: z.string().trim().min(1, "Informe o nome do canal.").max(60),
  taxaPercentual: z.string(),
  taxaFixa: z.string(),
});

export async function salvarCanal(_: Estado, form: FormData): Promise<Estado> {
  const v = esquemaCanal.safeParse(Object.fromEntries(form));
  if (!v.success) return { erro: v.error.issues[0].message };
  const pct = Number((v.data.taxaPercentual.trim() || "0").replace(",", "."));
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return { erro: "Taxa % deve ficar entre 0 e 100." };
  const fixa = v.data.taxaFixa.trim() === "" ? 0 : reaisParaCentavos(v.data.taxaFixa);
  if (fixa === null) return { erro: "Taxa fixa inválida. Use o formato 0,99." };

  const { supabase, negocio } = await obterNegocio();
  const linha = { nome: v.data.nome, taxa_percentual: Math.round(pct * 100) / 100, taxa_fixa_centavos: fixa };
  const { error } = v.data.id
    ? await supabase.from("canais").update(linha).eq("id", v.data.id).eq("negocio_id", negocio.id)
    : await supabase.from("canais").insert({ ...linha, negocio_id: negocio.id });
  if (error) return { erro: "Não foi possível salvar o canal." };
  revalidatePath("/", "layout");
  return { ok: `${v.data.nome} salvo.` };
}

export async function alternarCanal(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const ativo = form.get("ativo") === "true";
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("canais").update({ ativo }).eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
}

/** Apaga pedidos, produtos, ingredientes e despesas. Exige digitar APAGAR. */
export async function apagarTudo(_: Estado, form: FormData): Promise<Estado> {
  if (String(form.get("confirmacao") ?? "").trim().toUpperCase() !== "APAGAR") return { erro: 'Digite APAGAR para confirmar.' };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.rpc("apagar_dados", { p_negocio_id: negocio.id });
  if (error) return { erro: "Não foi possível apagar. Tente de novo." };
  revalidatePath("/", "layout");
  return { ok: "Tudo apagado. Sua conta e seus canais continuam." };
}

export async function carregarExemplo(): Promise<Estado> {
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.rpc("carregar_exemplo", { p_negocio_id: negocio.id });
  if (error) return { erro: error.message.includes("já tem") ? "Os dados de exemplo só podem ser carregados numa conta sem produtos." : "Não foi possível carregar o exemplo." };
  revalidatePath("/", "layout");
  return { ok: "Exemplo carregado." };
}
