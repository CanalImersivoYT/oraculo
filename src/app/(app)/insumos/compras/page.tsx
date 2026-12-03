import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { hojeNoFuso } from "@/lib/datas";
import { formatarMoeda, formatarNumero } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { AbasIngredientes } from "../abas";
import { excluirCompra } from "./actions";
import { NovaCompra } from "./nova-compra";

export const metadata = { title: "Compras | Oráculo" };

const diaCurto = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}`;

async function Formulario() {
  const { supabase, negocio } = await obterNegocio();
  const { data } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos")
    .eq("negocio_id", negocio.id)
    .eq("eh_preparo", false)
    .order("nome");
  return (
    <NovaCompra
      hoje={hojeNoFuso(negocio.fuso)}
      ingredientes={(data ?? []).map((i) => ({
        id: i.id,
        nome: i.nome,
        unidadeBase: i.unidade_base as UnidadeBase,
        quantidadeCompra: Number(i.quantidade_compra),
        precoCompraCentavos: i.preco_compra_centavos,
      }))}
    />
  );
}

async function Historico() {
  const { supabase, negocio } = await obterNegocio();
  const { data: compras } = await supabase
    .from("compras")
    .select("id, data, fornecedor, total_centavos, compra_itens(quantidade, preco_centavos, ingredientes(nome, unidade_base))")
    .eq("negocio_id", negocio.id)
    .order("data", { ascending: false })
    .order("criado_em", { ascending: false })
    .limit(30);

  if (!compras?.length) return <Card className="text-center text-sm text-zinc-600">Nenhuma compra registrada ainda.</Card>;
  return (
    <Card semEspaco>
      <ul className="divide-y divide-zinc-100" aria-label="Compras">
        {compras.map((c) => (
          <li key={c.id} className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-medium">{diaCurto(c.data)}</span>
                {c.fornecedor && <span className="text-zinc-500"> · {c.fornecedor}</span>}
              </p>
              <p className="text-xs text-zinc-600">
                {c.compra_itens
                  .map((i) => {
                    const e = paraUnidadeExibicao(Number(i.quantidade), (i.ingredientes?.unidade_base ?? "un") as UnidadeBase);
                    return `${i.ingredientes?.nome} ${formatarNumero(e.quantidade)} ${e.unidade} (${formatarMoeda(i.preco_centavos)})`;
                  })
                  .join(", ")}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold">{formatarMoeda(c.total_centavos)}</p>
            <form action={excluirCompra}>
              <input type="hidden" name="id" value={c.id} />
              <Button variante="fantasma" className="h-8 w-8 px-0 text-zinc-400 hover:text-red-700" aria-label={`Excluir compra de ${diaCurto(c.data)}`}>×</Button>
            </form>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-3 text-xs text-zinc-500">Excluir uma compra volta o insumo para o preço da compra anterior.</p>
    </Card>
  );
}

export default function PaginaCompras() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Compras</h1>
        <AbasIngredientes atual="compras" />
      </div>
      <Instrucao id="compras" passos={[
          "Toque nos insumos que você comprou. A quantidade da última compra já vem preenchida.",
          "Digite o preço que pagou em cada um. Você vê na hora se ficou mais caro (▲) ou mais barato (▼).",
          "Coloque a data e onde comprou (opcional) e toque em Registrar compra.",
          "Pronto: o custo dos insumos e dos produtos já usa o preço novo.",
        ]} dica="Compras não entram em Despesas, porque o custo dos insumos já sai de cada venda pela ficha técnica." />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.1fr_1fr] md:items-start">
        <Suspense fallback={<Carregando />}>
          <Formulario />
        </Suspense>
        <div className="space-y-2">
          <h2 className="font-semibold">Últimas compras</h2>
          <Suspense fallback={<Carregando />}>
            <Historico />
          </Suspense>
          <p className="text-xs text-zinc-500">
            Compras não entram nas despesas: o custo dos insumos já sai de cada venda pela ficha técnica.{" "}
            <Link href="/despesas" className="underline">Ver despesas</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
