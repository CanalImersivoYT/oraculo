"use server";

import { z } from "zod";
import { obterNegocio } from "@/lib/negocio";

const Esquema = z.object({ nota: z.number().int().min(0).max(10), comentario: z.string().trim().max(500) });

export async function enviarAvaliacao(entrada: { nota: number; comentario: string }) {
  const dados = Esquema.safeParse(entrada);
  if (!dados.success) return { erro: "Escolha uma nota de 0 a 10." };
  const { supabase, negocio } = await obterNegocio();
  const { error } = await supabase.from("avaliacoes").insert({ negocio_id: negocio.id, ...dados.data });
  if (error) return { erro: "Não deu para enviar agora. Tente de novo." };
  return { ok: true };
}
