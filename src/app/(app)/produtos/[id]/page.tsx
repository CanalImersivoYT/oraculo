import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { centavosParaCampo } from "@/lib/formato";
import { excluirProduto } from "../actions";
import { carregarBase } from "../dados";
import { EditorProduto } from "../editor-produto";

export const metadata = { title: "Editar produto | Oráculo" };

export default async function PaginaEditarProduto({ params }: PageProps<"/produtos/[id]">) {
  const { id } = await params;
  const { supabase, negocio, ingredientes, canais } = await carregarBase();
  const { data: p } = await supabase
    .from("produtos")
    .select("id, nome, categoria, preco_venda_centavos, custo_manual_centavos, ficha_itens(ingrediente_id, quantidade)")
    .eq("negocio_id", negocio.id)
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();

  return (
    <div className="space-y-4">
      <Link href="/produtos" className="text-sm text-emerald-700 hover:underline">← Produtos</Link>
      <h1 className="text-2xl font-semibold">{p.nome}</h1>
      <EditorProduto
        ingredientes={ingredientes}
        canais={canais}
        inicial={{
          id: p.id,
          nome: p.nome,
          categoria: p.categoria ?? "",
          preco: p.preco_venda_centavos > 0 ? centavosParaCampo(p.preco_venda_centavos) : "",
          custoManual: p.custo_manual_centavos !== null ? centavosParaCampo(p.custo_manual_centavos) : "",
          itens: p.ficha_itens.map((i) => ({ ingredienteId: i.ingrediente_id, quantidade: Number(i.quantidade) })),
        }}
      />
      <form action={excluirProduto} className="text-right">
        <input type="hidden" name="id" value={p.id} />
        <Button variante="fantasma" className="text-red-700 hover:bg-red-50">Excluir produto</Button>
      </form>
    </div>
  );
}
