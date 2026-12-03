import { ListaComBusca } from "@/components/lista-com-busca";
import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { removerDaLista } from "@/app/(app)/insumos/actions";
import { BotaoRemover } from "@/components/botao-remover";
import { custoPor100, custoReferencia, paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { formatarMoeda, formatarMoedaPrecisa, formatarNumero } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { AbasIngredientes } from "./abas";
import { FormIngrediente } from "./form-ingrediente";

export const metadata = { title: "Meus insumos | Oráculo" };

async function ListaIngredientes() {
  const { supabase, negocio } = await obterNegocio();
  const { data: ingredientes } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos, compra_itens(quantidade, preco_centavos, compras(data, criado_em))")
    .eq("negocio_id", negocio.id)
    .eq("eh_preparo", false)
    .order("nome");

  // Variação entre as duas últimas compras de cada ingrediente
  const variacao = (itens: { quantidade: number; preco_centavos: number; compras: { data: string; criado_em: string } | null }[]) => {
    const ord = [...itens].sort((a, b) => (b.compras!.data + b.compras!.criado_em).localeCompare(a.compras!.data + a.compras!.criado_em));
    if (ord.length < 2) return { ultima: ord[0]?.compras?.data, pct: null };
    const [u, a] = ord.map((i) => i.preco_centavos / Number(i.quantidade));
    return { ultima: ord[0].compras!.data, pct: a > 0 ? ((u - a) / a) * 100 : null };
  };

  if (!ingredientes?.length) {
    return (
      <Card className="text-center text-sm text-zinc-600">
        Nenhum insumo ainda. Comece pelos do seu lanche mais vendido.
      </Card>
    );
  }

  return (
    <Card semEspaco>
      <ListaComBusca rotulo="insumo" className="divide-y divide-zinc-100" itens={ingredientes.map((i) => {
          const unidade = i.unidade_base as UnidadeBase;
          const qtd = Number(i.quantidade_compra);
          const compra = paraUnidadeExibicao(qtd, unidade);
          const ref = custoReferencia(i.preco_compra_centavos, qtd, unidade);
          const cem = custoPor100(i.preco_compra_centavos, qtd, unidade);
          const v = variacao(i.compra_itens);
          return { chave: i.id, texto: i.nome, conteudo: (
            <li className="flex items-center gap-1 pr-3 hover:bg-zinc-50">
              <Link href={`/insumos/${i.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3 pl-5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.nome}</p>
                  <p className="text-xs text-zinc-500">
                    {formatarNumero(compra.quantidade)} {compra.unidade} por {formatarMoeda(i.preco_compra_centavos)}
                    {v.ultima && ` · comprado em ${v.ultima.slice(8, 10)}/${v.ultima.slice(5, 7)}`}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold">
                  {formatarMoedaPrecisa(cem.centavos)}
                  {cem.unidade === "un" && <span className="font-normal text-zinc-500">/un</span>}
                  {cem.unidade !== "un" && <span className="block text-xs font-normal text-zinc-500">a cada {cem.unidade}<span className="hidden sm:inline"> · {formatarMoedaPrecisa(ref.centavos)}/{ref.unidade}</span></span>}
                  {v.pct !== null && Math.abs(v.pct) >= 0.1 && (
                    <span className={`block text-xs ${v.pct > 0 ? "text-red-700" : "text-emerald-700"}`}>
                      {v.pct > 0 ? "▲" : "▼"} {Math.abs(v.pct).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
                    </span>
                  )}
                </p>
              </Link>
              <BotaoRemover id={i.id} nome={i.nome} acao={removerDaLista} />
            </li>
          ) };
        })} />
    </Card>
  );
}

export default function PaginaIngredientes() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Meus insumos</h1>
        <AbasIngredientes atual="lista" />
      </div>
      <Instrucao id="insumos" passos={[
          "Cadastre cada insumo do jeito que você compra: nome, quantidade (ex.: 2 kg) e quanto pagou (ex.: R$ 89,90).",
          "O Oráculo mostra quanto custa cada 100 g (ou 100 ml, ou a unidade). Esse custo vai direto para as fichas dos produtos.",
          "Comprou de novo? Vá em Compras e registre: o preço novo substitui o antigo e fica no histórico.",
          "Toque num insumo para ver o histórico de preços ou corrigir o cadastro. O × do lado remove.",
        ]} />
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1.2fr] md:items-start">
      <div className="space-y-3 md:order-2">
        <Link href="/insumos/compras" className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm hover:border-emerald-400">
          <span><span className="font-semibold text-emerald-800">Comprou de novo?</span> <span className="text-zinc-700">Registre a compra e os preços se atualizam sozinhos.</span></span>
          <span className="shrink-0 font-semibold text-emerald-800">Registrar compra →</span>
        </Link>
        <Suspense fallback={<Carregando />}>
          <ListaIngredientes />
        </Suspense>
      </div>
      <Card className="md:order-1">
        <h2 className="mb-4 font-semibold">Novo insumo</h2>
        <FormIngrediente />
      </Card>
    </div>
    </div>
  );
}
