"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { custoPor100, custoReferencia, lerQuantidade, paraUnidadeBase, reaisParaCentavos, UNIDADES_COMPRA, type UnidadeCompra } from "@/lib/calculos";
import { formatarMoedaPrecisa } from "@/lib/formato";
import { salvarIngrediente } from "./actions";

type Props = { inicial?: { id: string; nome: string; quantidade: string; unidade: UnidadeCompra; preco: string } };

function previa(form: HTMLFormElement | null) {
  if (!form) return null;
  const f = new FormData(form);
  const q = lerQuantidade(String(f.get("quantidade") ?? ""));
  const p = reaisParaCentavos(String(f.get("preco") ?? ""));
  if (q === null || p === null) return null;
  const base = paraUnidadeBase(q, f.get("unidade") as UnidadeCompra);
  const ref = custoReferencia(p, base.quantidade, base.unidadeBase);
  const cem = custoPor100(p, base.quantidade, base.unidadeBase);
  if (cem.unidade === "un") return `Custo: ${formatarMoedaPrecisa(cem.centavos)} por unidade`;
  return `Custo: ${formatarMoedaPrecisa(cem.centavos)} a cada ${cem.unidade} (${formatarMoedaPrecisa(ref.centavos)}/${ref.unidade})`;
}

export function FormIngrediente({ inicial }: Props) {
  const [estado, formAction, enviando] = useActionState(salvarIngrediente, {});
  const [textoPrevia, setTextoPrevia] = useState<string | null>(null);
  const v = estado.valores ?? inicial;

  return (
    <form
      action={formAction}
      onChange={(e) => setTextoPrevia(previa(e.currentTarget))}
      onReset={() => setTextoPrevia(null)}
      className="space-y-4"
    >
      {inicial && <input type="hidden" name="id" value={inicial.id} />}
      <div className="space-y-1.5">
        <Label htmlFor="nome">Insumo</Label>
        <Input id="nome" name="nome" placeholder="Ex.: Carne moída, Pão brioche" defaultValue={v?.nome} required maxLength={80} />
      </div>
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-zinc-800">Como você compra</legend>
        <div className="grid grid-cols-[1fr_1.4fr] gap-2">
          <div>
            <Label htmlFor="quantidade" className="sr-only">Quantidade</Label>
            <Input id="quantidade" name="quantidade" inputMode="decimal" placeholder="Qtd. ex.: 1" defaultValue={v?.quantidade} required />
          </div>
          <div>
            <Label htmlFor="unidade" className="sr-only">Unidade</Label>
            <select
              id="unidade"
              name="unidade"
              defaultValue={v?.unidade ?? "kg"}
              className="h-11 w-full rounded-lg border border-zinc-300 bg-cartao px-3 text-base"
            >
              {UNIDADES_COMPRA.map((u) => (
                <option key={u.valor} value={u.valor}>{u.rotulo}</option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="preco">Preço pago (R$)</Label>
        <Input id="preco" name="preco" inputMode="decimal" placeholder="Ex.: 45,90" defaultValue={v?.preco} required />
      </div>
      <p aria-live="polite" className="min-h-5 text-sm font-medium text-emerald-700">{textoPrevia}</p>
      {estado.erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{estado.erro}</p>}
      {estado.ok && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{estado.ok}</p>}
      <Button type="submit" className="w-full sm:w-auto" disabled={enviando}>
        {enviando ? "Salvando..." : inicial ? "Salvar alterações" : "Adicionar insumo"}
      </Button>
    </form>
  );
}
