import { ListaComBusca } from "@/components/lista-com-busca";
import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { custoComFallback, resultadoVenda } from "@/lib/calculos";
import { formatarMoeda } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { carregarBase } from "./dados";

export const metadata = { title: "Produtos | Oráculo" };

async function ListaProdutos() {
  const { supabase, negocio, canais } = await carregarBase();
  const { data: produtos } = await supabase
    .from("produtos")
    .select("id, nome, categoria, preco_venda_centavos, custo_manual_centavos, ficha_itens(quantidade, ingredientes(preco_compra_centavos, quantidade_compra))")
    .eq("negocio_id", negocio.id)
    .order("nome");

  if (!produtos?.length) {
    return (
      <Card className="text-center text-sm text-zinc-600">
        Nenhum produto ainda. Monte o seu lanche mais vendido e veja quanto ele dá de lucro.
      </Card>
    );
  }

  return (
    <ListaComBusca
      rotulo="produto"
      classeBusca="mb-3"
      className="grid gap-3 sm:grid-cols-2"
      itens={produtos.map((p) => {
        const custo = custoComFallback(
          p.ficha_itens.map((i) => ({
            quantidade: Number(i.quantidade),
            precoCompraCentavos: i.ingredientes?.preco_compra_centavos ?? 0,
            quantidadeCompra: Number(i.ingredientes?.quantidade_compra ?? 1),
          })),
          p.custo_manual_centavos,
        );
        return { chave: p.id, texto: `${p.nome} ${p.categoria ?? ""}`, conteudo: (
          <li>
            <Link href={`/produtos/${p.id}`} className="block rounded-xl border border-zinc-200 bg-cartao p-4 shadow-sm hover:border-emerald-300">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.nome}</p>
                  <p className="text-xs text-zinc-500">
                    {p.categoria ? `${p.categoria} · ` : ""}custo {formatarMoeda(Math.round(custo))}
                  </p>
                </div>
                <p className="shrink-0 font-semibold">{p.preco_venda_centavos > 0 ? formatarMoeda(p.preco_venda_centavos) : "sem preço"}</p>
              </div>
              {p.preco_venda_centavos > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {canais.map((c) => {
                    const r = resultadoVenda(p.preco_venda_centavos, custo, c);
                    return (
                      <span
                        key={c.nome}
                        className={cn("rounded-full px-2 py-0.5 text-xs", r.lucro < 0 ? "bg-red-50 text-red-700" : r.margem < 10 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800")}
                      >
                        {c.nome}: {r.lucro < 0 ? "prejuízo " : "lucro "}
                        {formatarMoeda(Math.round(r.lucro))}
                      </span>
                    );
                  })}
                </div>
              )}
            </Link>
          </li>
        ) };
      })}
    />
  );
}

export default function PaginaProdutos() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <Link href="/produtos/novo" className="inline-flex h-11 items-center rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-marca-escura">
          + Novo produto
        </Link>
      </div>
      <Instrucao id="produtos" passos={[
          "Toque em + Novo produto e dê um nome (ex.: X-Bacon).",
          "Monte a ficha: escolha os insumos e quanto vai de cada um (ex.: 150 g de carne, 1 pão). O custo aparece na hora.",
          "Digite o preço de venda e veja o lucro em cada canal, já com a taxa do iFood. Ou peça um preço pela margem que você quer.",
          "Quando um insumo muda de preço numa compra, o custo do produto se atualiza sozinho.",
        ]} />
      <Suspense fallback={<Carregando />}>
        <ListaProdutos />
      </Suspense>
    </div>
  );
}
