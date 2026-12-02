"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apagarTudo, salvarCanal, salvarNegocio, type Estado } from "./actions";

function Aviso({ estado }: { estado: Estado }) {
  if (estado.erro) return <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{estado.erro}</p>;
  if (estado.ok) return <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{estado.ok}</p>;
  return null;
}

export function FormNegocio({ nome }: { nome: string }) {
  const [estado, acao, enviando] = useActionState(salvarNegocio, {});
  return (
    <form action={acao} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="nome-negocio">Nome do negócio</Label>
        <Input id="nome-negocio" name="nome" defaultValue={nome} required maxLength={120} />
      </div>
      <Aviso estado={estado} />
      <Button type="submit" variante="secundario" disabled={enviando}>{enviando ? "Salvando..." : "Salvar nome"}</Button>
    </form>
  );
}

type Canal = { id: string; nome: string; taxaPercentual: string; taxaFixa: string };

export function FormCanal({ canal, sufixo }: { canal?: Canal; sufixo: string }) {
  const [estado, acao, enviando] = useActionState(salvarCanal, {});
  return (
    <form action={acao} className="space-y-2">
      {canal && <input type="hidden" name="id" value={canal.id} />}
      <div className="grid grid-cols-[1fr_5.5rem_6rem] gap-2">
        <div>
          <Label htmlFor={`nome-${sufixo}`} className="text-xs">Canal</Label>
          <Input id={`nome-${sufixo}`} name="nome" defaultValue={canal?.nome} placeholder="Ex.: Rappi" required maxLength={60} />
        </div>
        <div>
          <Label htmlFor={`pct-${sufixo}`} className="text-xs">Taxa %</Label>
          <Input id={`pct-${sufixo}`} name="taxaPercentual" inputMode="decimal" defaultValue={canal?.taxaPercentual ?? "0"} />
        </div>
        <div>
          <Label htmlFor={`fixa-${sufixo}`} className="text-xs">Por pedido R$</Label>
          <Input id={`fixa-${sufixo}`} name="taxaFixa" inputMode="decimal" defaultValue={canal?.taxaFixa ?? "0,00"} />
        </div>
      </div>
      <Aviso estado={estado} />
      <Button type="submit" variante="secundario" className="h-9" disabled={enviando}>
        {enviando ? "Salvando..." : canal ? "Salvar" : "Adicionar canal"}
      </Button>
    </form>
  );
}

export function FormApagar() {
  const [estado, acao, enviando] = useActionState(apagarTudo, {});
  return (
    <form action={acao} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="confirmacao">Para confirmar, digite APAGAR</Label>
        <Input id="confirmacao" name="confirmacao" autoComplete="off" />
      </div>
      <Aviso estado={estado} />
      <Button type="submit" variante="secundario" className="border-red-300 text-red-700 hover:bg-red-50" disabled={enviando}>
        {enviando ? "Apagando..." : "Apagar todos os dados"}
      </Button>
    </form>
  );
}
