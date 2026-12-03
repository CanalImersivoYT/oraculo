import { redirect } from "next/navigation";
import { situacaoAssinatura } from "@/lib/assinatura";
import { criarClienteServidor } from "@/lib/supabase/server";

// Retorna o negócio do usuário logado (no MVP, 1 dono = 1 negócio).
export async function obterNegocio() {
  const supabase = await criarClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/entrar");

  const { data: negocio } = await supabase
    .from("negocios")
    .select("id, nome, fuso")
    .eq("dono_id", claims.claims.sub)
    .single();
  if (!negocio) redirect("/entrar");
  return { supabase, negocio, email: claims.claims.email as string | undefined };
}

/** Situação da assinatura do negócio do usuário logado. */
export async function obterSituacao() {
  const { supabase, negocio } = await obterNegocio();
  const { data } = await supabase.from("assinaturas").select("status, teste_ate, pago_ate").eq("negocio_id", negocio.id).maybeSingle();
  return situacaoAssinatura(data);
}
