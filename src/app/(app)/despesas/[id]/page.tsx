import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { hojeNoFuso } from "@/lib/datas";
import { centavosParaCampo } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { excluirDespesa, reativarDespesa } from "../actions";
import { FormDespesa } from "../form-despesa";

export const metadata = { title: "Editar despesa | Oráculo" };

export default async function PaginaEditarDespesa({ params }: PageProps<"/despesas/[id]">) {
  const { id } = await params;
  const { supabase, negocio } = await obterNegocio();
  const { data: d } = await supabase
    .from("despesas")
    .select("id, descricao, categoria, tipo, valor_centavos, data, fim")
    .eq("negocio_id", negocio.id)
    .eq("id", id)
    .maybeSingle();
  if (!d) notFound();
  const tipo = d.tipo as "fixa" | "variavel";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href={`/despesas?mes=${d.data.slice(0, 7)}`} className="text-sm text-emerald-700 hover:underline">← Despesas</Link>
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Editar despesa</h1>
        {tipo === "fixa" && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Mudar o valor de uma fixa muda também os meses passados. Se o aluguel subiu, use &quot;parar&quot; na antiga e crie uma nova.
          </p>
        )}
        <FormDespesa
          hoje={hojeNoFuso(negocio.fuso)}
          inicial={{
            id: d.id,
            descricao: d.descricao,
            categoria: d.categoria,
            tipo,
            valor: centavosParaCampo(d.valor_centavos),
            data: tipo === "variavel" ? d.data : "",
            mesInicio: d.data.slice(0, 7),
          }}
        />
      </Card>
      <div className="flex justify-end gap-2">
        {d.fim && (
          <form action={reativarDespesa}>
            <input type="hidden" name="id" value={d.id} />
            <Button variante="secundario">Voltar a contar todo mês</Button>
          </form>
        )}
        <form action={excluirDespesa}>
          <input type="hidden" name="id" value={d.id} />
          <Button variante="fantasma" className="text-red-700 hover:bg-red-50">Excluir despesa</Button>
        </form>
      </div>
    </div>
  );
}
