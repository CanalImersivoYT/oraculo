import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import type { Canal } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";
import { Assistente } from "./assistente";

export const metadata = { title: "Boas-vindas | Oráculo" };

async function Conteudo() {
  const { supabase, negocio } = await obterNegocio();
  const { data } = await supabase
    .from("canais")
    .select("nome, taxa_percentual, taxa_fixa_centavos")
    .eq("negocio_id", negocio.id)
    .eq("ativo", true)
    .order("criado_em");
  const canais: Canal[] = (data ?? []).map((c) => ({ nome: c.nome, taxaPercentual: Number(c.taxa_percentual), taxaFixaCentavos: c.taxa_fixa_centavos }));
  return <Assistente canais={canais} nomeNegocio={negocio.nome} />;
}

export default function PaginaBoasVindas() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}
