import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { custoReferencia, paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { centavosParaCampo, formatarMoeda, formatarMoedaPrecisa, formatarNumero } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { excluirIngrediente } from "../actions";
import { FormIngrediente } from "../form-ingrediente";

export const metadata = { title: "Editar insumo | Oráculo" };

export default async function PaginaEditarIngrediente({ params, searchParams }: PageProps<"/insumos/[id]">) {
  const { id } = await params;
  const { erro } = await searchParams;
  const { supabase, negocio } = await obterNegocio();
  const { data: i } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos, eh_preparo")
    .eq("negocio_id", negocio.id)
    .eq("id", id)
    .maybeSingle();
  if (!i) notFound();
  if (i.eh_preparo) redirect(`/insumos/preparos/${i.id}`);
  const { data: historico } = await supabase
    .from("compra_itens")
    .select("id, quantidade, preco_centavos, compras!inner(data, fornecedor, criado_em)")
    .eq("ingrediente_id", i.id)
    .order("data", { referencedTable: "compras", ascending: false })
    .limit(20);
  const hist = (historico ?? []).sort((a, b) => (b.compras.data + b.compras.criado_em).localeCompare(a.compras.data + a.compras.criado_em));

  const compra = paraUnidadeExibicao(Number(i.quantidade_compra), i.unidade_base as UnidadeBase);

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href="/insumos" className="text-sm text-emerald-700 hover:underline">← Meus insumos</Link>
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Editar insumo</h1>
        <FormIngrediente
          inicial={{
            id: i.id,
            nome: i.nome,
            quantidade: String(compra.quantidade).replace(".", ","),
            unidade: compra.unidade,
            preco: centavosParaCampo(i.preco_compra_centavos),
          }}
        />
      </Card>
      <Card semEspaco>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="font-semibold">Histórico de preços</h2>
          <Link href="/insumos/compras" className="text-sm font-medium text-emerald-700 hover:underline">Registrar compra</Link>
        </div>
        {hist.length === 0 ? <p className="px-5 pb-4 text-sm text-zinc-500">Nenhuma compra registrada.</p> : (
          <ul className="divide-y divide-zinc-100 pb-2 text-sm">
            {hist.map((h) => {
              const e = paraUnidadeExibicao(Number(h.quantidade), i.unidade_base as UnidadeBase);
              const r = custoReferencia(h.preco_centavos, Number(h.quantidade), i.unidade_base as UnidadeBase);
              return (
                <li key={h.id} className="flex justify-between gap-3 px-5 py-2">
                  <span>
                    {h.compras.data.slice(8, 10)}/{h.compras.data.slice(5, 7)}/{h.compras.data.slice(0, 4)}
                    <span className="text-zinc-500"> · {formatarNumero(e.quantidade)} {e.unidade} por {formatarMoeda(h.preco_centavos)}{h.compras.fornecedor ? ` · ${h.compras.fornecedor}` : ""}</span>
                  </span>
                  <span className="shrink-0 font-medium">{formatarMoedaPrecisa(r.centavos)}/{r.unidade}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {erro === "em-uso" && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          Esse item está na ficha de algum produto ou receita base. Tire ele de lá antes de excluir.
        </p>
      )}
      <form action={excluirIngrediente} className="text-right">
        <input type="hidden" name="id" value={i.id} />
        <Button variante="fantasma" className="text-red-700 hover:bg-red-50">Excluir insumo</Button>
      </form>
    </div>
  );
}
