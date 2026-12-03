"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { obterNegocio } from "@/lib/negocio";

const nova = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tipo: z.enum(["registro", "plano"]),
  texto: z.string().trim().min(1, "Escreva alguma coisa.").max(500, "Texto muito longo (máx. 500)."),
});

export async function adicionarNota(form: FormData): Promise<{ erro?: string }> {
  const v = nova.safeParse({ data: form.get("data"), tipo: form.get("tipo"), texto: form.get("texto") });
  if (!v.success) return { erro: v.error.issues[0].message };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("agenda").insert({ negocio_id: negocio.id, ...v.data });
  if (error) return { erro: "Não foi possível salvar. Tente de novo." };
  revalidatePath("/", "layout");
  return {};
}

export async function marcarFeito(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("agenda").update({ feito: form.get("feito") === "1" }).eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
}

export async function excluirNota(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const { supabase, negocio } = await obterNegocio();
  await supabase.from("agenda").delete().eq("id", id.data).eq("negocio_id", negocio.id);
  revalidatePath("/", "layout");
}
