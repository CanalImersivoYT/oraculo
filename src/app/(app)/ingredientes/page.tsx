import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { custoReferencia, paraUnidadeExibicao, type UnidadeBase } from "@/lib/calculos";
import { formatarMoeda, formatarMoedaPrecisa, formatarNumero } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { FormIngrediente } from "./form-ingrediente";

export const metadata = { title: "Ingredientes | Oráculo" };

async function ListaIngredientes() {
  const { supabase, negocio } = await obterNegocio();
  const { data: ingredientes } = await supabase
    .from("ingredientes")
    .select("id, nome, unidade_base, quantidade_compra, preco_compra_centavos")
    .eq("negocio_id", negocio.id)
    .order("nome");

  if (!ingredientes?.length) {
    return (
      <Card className="text-center text-sm text-zinc-600">
        Nenhum ingrediente ainda. Comece pelos do seu lanche mais vendido.
      </Card>
    );
  }

  return (
    <Card className="p-0">
      <ul className="divide-y divide-zinc-100">
        {ingredientes.map((i) => {
          const unidade = i.unidade_base as UnidadeBase;
          const qtd = Number(i.quantidade_compra);
          const compra = paraUnidadeExibicao(qtd, unidade);
          const ref = custoReferencia(i.preco_compra_centavos, qtd, unidade);
          return (
            <li key={i.id}>
              <Link href={`/ingredientes/${i.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-zinc-50">
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.nome}</p>
                  <p className="text-xs text-zinc-500">
                    {formatarNumero(compra.quantidade)} {compra.unidade} por {formatarMoeda(i.preco_compra_centavos)}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold">
                  {formatarMoedaPrecisa(ref.centavos)}
                  <span className="font-normal text-zinc-500">/{ref.unidade}</span>
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function PaginaIngredientes() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-start">
      <div className="space-y-2 md:order-2">
        <h1 className="text-2xl font-semibold">Ingredientes</h1>
        <p className="text-sm text-zinc-600">Toque em um ingrediente para editar o preço quando ele mudar.</p>
        <Suspense fallback={<Carregando />}>
          <ListaIngredientes />
        </Suspense>
      </div>
      <Card className="md:order-1">
        <h2 className="mb-4 font-semibold">Novo ingrediente</h2>
        <FormIngrediente />
      </Card>
    </div>
  );
}
