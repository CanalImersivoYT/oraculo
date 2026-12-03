"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORIAS } from "@/lib/despesas";
import { cn } from "@/lib/utils";
import { salvarDespesa } from "./actions";

type Inicial = { id: string; descricao: string; categoria: string; tipo: "fixa" | "variavel"; valor: string; data: string; mesInicio: string };
type Props = { inicial?: Inicial; hoje: string };

export function FormDespesa({ inicial, hoje }: Props) {
  const [estado, formAction, enviando] = useActionState(salvarDespesa, {});
  const v = estado.valores ?? inicial;
  const [tipo, setTipo] = useState<"fixa" | "variavel">(inicial?.tipo ?? "variavel");

  return (
    <form action={formAction} className="space-y-4">
      {inicial && <input type="hidden" name="id" value={inicial.id} />}
      {/* o tipo vai num campo oculto: o React limpa os radios ao reiniciar o formulário */}
      <input type="hidden" name="tipo" value={tipo} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-zinc-800">Tipo</legend>
        <div className="grid grid-cols-2 gap-2">
          {([
            ["variavel", "Variável", "Gasto de um dia"],
            ["fixa", "Fixa", "Repete todo mês"],
          ] as const).map(([valor, rotulo, dica]) => (
            <label
              key={valor}
              className={cn(
                "cursor-pointer rounded-lg border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-emerald-600",
                tipo === valor ? "border-emerald-600 bg-emerald-50" : "border-zinc-300 bg-cartao",
              )}
            >
              <input type="radio" name="tipo-escolha" value={valor} checked={tipo === valor} onChange={() => setTipo(valor)} className="sr-only" />
              <span className="block text-sm font-medium">{rotulo}</span>
              <span className="text-xs text-zinc-500">{dica}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-1.5">
        <Label htmlFor="descricao">Descrição</Label>
        <Input id="descricao" name="descricao" required maxLength={80} defaultValue={estado.ok ? "" : v?.descricao}
          placeholder={tipo === "fixa" ? "Ex.: Aluguel da loja" : "Ex.: Botijão de gás"} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="valor">{tipo === "fixa" ? "Valor por mês (R$)" : "Valor (R$)"}</Label>
          <Input id="valor" name="valor" inputMode="decimal" required placeholder="0,00" defaultValue={estado.ok ? "" : v?.valor} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="categoria">Categoria</Label>
          <select id="categoria" name="categoria" defaultValue={estado.ok ? "Outros" : (v?.categoria ?? "Outros")}
            className="h-11 w-full rounded-lg border border-zinc-300 bg-cartao px-2 text-base">
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      {tipo === "variavel" ? (
        <div className="space-y-1.5">
          <Label htmlFor="data">Data</Label>
          <Input id="data" name="data" type="date" required max={hoje} defaultValue={v?.data || hoje} />
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="mesInicio">Vale a partir de</Label>
          <Input id="mesInicio" name="mesInicio" type="month" required defaultValue={v?.mesInicio || hoje.slice(0, 7)} />
        </div>
      )}
      {estado.erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{estado.erro}</p>}
      {estado.ok && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{estado.ok}</p>}
      <Button type="submit" disabled={enviando} className="w-full sm:w-auto">
        {enviando ? "Salvando..." : inicial ? "Salvar alterações" : "Adicionar despesa"}
      </Button>
    </form>
  );
}
