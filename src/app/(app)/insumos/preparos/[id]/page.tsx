import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { paraUnidadeExibicao, type UnidadeBase, type UnidadeCompra } from "@/lib/calculos";
import { obterNegocio } from "@/lib/negocio";
import { excluirPreparo } from "../actions";
import { insumosComuns } from "../dados";
import { EditorPreparo } from "../editor-preparo";

export const metadata = { title: "Editar receita base | Oráculo" };

export default async function PaginaEditarPreparo({ params, searchParams }: PageProps<"/insumos/preparos/[id]">) {
  const { id } = await params;
  const { erro } = await searchParams;
  const { supabase, negocio } = await obterNegocio();
  const { data: p } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preparo_itens!preparo_itens_preparo_id_negocio_id_fkey(ingrediente_id, quantidade)")
    .eq("negocio_id", negocio.id)
    .eq("eh_preparo", true)
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();
  const rende = paraUnidadeExibicao(Number(p.quantidade_compra), p.unidade_base as UnidadeBase);

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href="/insumos/preparos" className="text-sm text-emerald-700 hover:underline">← Receitas base</Link>
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Editar receita base</h1>
        <EditorPreparo
          insumos={await insumosComuns()}
          inicial={{
            id: p.id,
            nome: p.nome,
            rendimento: String(rende.quantidade).replace(".", ","),
            unidade: rende.unidade as UnidadeCompra,
            itens: p.preparo_itens.map((i) => ({ ingredienteId: i.ingrediente_id, quantidade: Number(i.quantidade) })),
          }}
        />
      </Card>
      <Card>
        {erro === "em-uso" && <p role="alert" className="mb-3 text-sm text-red-700">Essa receita está na ficha de algum produto. Tire ela dos produtos antes de excluir.</p>}
        <form action={excluirPreparo}>
          <input type="hidden" name="id" value={p.id} />
          <Button type="submit" variante="secundario" className="w-full text-red-700">Excluir receita</Button>
        </form>
      </Card>
    </div>
  );
}
