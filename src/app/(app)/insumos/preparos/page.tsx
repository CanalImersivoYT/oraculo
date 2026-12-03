import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Instrucao } from "@/components/instrucao";
import { removerDaLista } from "@/app/(app)/insumos/actions";
import { BotaoRemover } from "@/components/botao-remover";
import { Card } from "@/components/ui/card";
import { custoPor100, custoReferencia, paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { formatarMoeda, formatarMoedaPrecisa, formatarNumero } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { AbasIngredientes } from "../abas";
import { insumosComuns } from "./dados";
import { EditorPreparo } from "./editor-preparo";

export const metadata = { title: "Receitas base | Oráculo" };

async function Lista() {
  const { supabase, negocio } = await obterNegocio();
  const { data } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos, preparo_itens!preparo_itens_preparo_id_negocio_id_fkey(id)")
    .eq("negocio_id", negocio.id)
    .eq("eh_preparo", true)
    .order("nome");
  if (!data?.length) {
    return <Card className="text-center text-sm text-zinc-600">Nenhuma receita base ainda. Ex.: molho da casa, massa de pizza, carne temperada.</Card>;
  }
  return (
    <Card semEspaco>
      <ul className="divide-y divide-zinc-100">
        {data.map((p) => {
          const u = p.unidade_base as UnidadeBase;
          const q = Number(p.quantidade_compra);
          const rende = paraUnidadeExibicao(q, u);
          const ref = custoReferencia(p.preco_compra_centavos, q, u);
          const cem = custoPor100(p.preco_compra_centavos, q, u);
          return (
            <li key={p.id} className="flex items-center gap-1 pr-3 hover:bg-zinc-50">
              <Link href={`/insumos/preparos/${p.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3 pl-5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.nome}</p>
                  <p className="text-xs text-zinc-500">
                    {p.preparo_itens.length} insumos · rende {formatarNumero(rende.quantidade)} {rende.unidade} · lote {formatarMoeda(p.preco_compra_centavos)}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold">
                  {formatarMoedaPrecisa(cem.centavos)}{cem.unidade === "un" && <span className="font-normal text-zinc-500">/un</span>}
                  {cem.unidade !== "un" && <span className="block text-xs font-normal text-zinc-500">a cada {cem.unidade}<span className="hidden sm:inline"> · {formatarMoedaPrecisa(ref.centavos)}/{ref.unidade}</span></span>}
                </p>
              </Link>
              <BotaoRemover id={p.id} nome={p.nome} acao={removerDaLista} />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

async function Editor() {
  return <EditorPreparo insumos={await insumosComuns()} />;
}

export default function PaginaPreparos() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Receitas base</h1>
        <AbasIngredientes atual="preparos" />
      </div>
      <Instrucao id="preparos" passos={[
          "Receita base é algo que você prepara antes e usa em vários produtos: molho, massa, carne temperada, maionese da casa.",
          "Coloque os insumos do lote inteiro e quanto ele rende pronto (ex.: rende 2 kg).",
          "O Oráculo calcula o custo por kg, litro ou unidade. Nos produtos, a receita aparece na lista de insumos com \"(receita)\".",
          "Quando o preço de um insumo muda numa compra, o custo da receita e dos produtos se atualiza sozinho.",
        ]} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.1fr_1fr] md:items-start">
        <div className="md:order-2">
          <Suspense fallback={<Carregando />}><Lista /></Suspense>
        </div>
        <Card className="md:order-1">
          <h2 className="mb-4 font-semibold">Nova receita base</h2>
          <Suspense fallback={<Carregando />}><Editor /></Suspense>
        </Card>
      </div>
    </div>
  );
}
