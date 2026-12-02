import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { centavosParaCampo } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { excluirIngrediente } from "../actions";
import { FormIngrediente } from "../form-ingrediente";

export const metadata = { title: "Editar ingrediente | Oráculo" };

export default async function PaginaEditarIngrediente({ params }: PageProps<"/ingredientes/[id]">) {
  const { id } = await params;
  const { supabase, negocio } = await obterNegocio();
  const { data: i } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos")
    .eq("negocio_id", negocio.id)
    .eq("id", id)
    .maybeSingle();
  if (!i) notFound();

  const compra = paraUnidadeExibicao(Number(i.quantidade_compra), i.unidade_base as UnidadeBase);

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href="/ingredientes" className="text-sm text-emerald-700 hover:underline">← Ingredientes</Link>
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Editar ingrediente</h1>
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
      <form action={excluirIngrediente} className="text-right">
        <input type="hidden" name="id" value={i.id} />
        <Button variante="fantasma" className="text-red-700 hover:bg-red-50">Excluir ingrediente</Button>
      </form>
    </div>
  );
}
