"use client";

import { useState, useTransition } from "react";
import { criarInsumoRapido } from "@/app/(app)/insumos/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UNIDADES_COMPRA } from "@/lib/calculos";

export type InsumoCriado = Extract<Awaited<ReturnType<typeof criarInsumoRapido>>, { insumo: unknown }>["insumo"];

/** Mini formulário "Não achou? Crie o insumo aqui" usado dentro dos editores. */
export function NovoInsumoRapido({ aoCriar }: { aoCriar: (i: InsumoCriado) => void }) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [unidade, setUnidade] = useState("kg");
  const [preco, setPreco] = useState("");
  const [erro, setErro] = useState<string>();
  const [salvando, iniciar] = useTransition();

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="text-sm font-medium text-emerald-700 hover:underline">
        Não achou o insumo? Crie aqui
      </button>
    );
  }
  return (
    <div className="space-y-2 rounded-lg border border-dashed border-emerald-300 bg-emerald-50 p-3">
      <p className="text-sm font-medium">Novo insumo</p>
      <Input aria-label="Nome do novo insumo" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Cebola" maxLength={80} />
      <div className="grid grid-cols-[1fr_1.2fr_1fr] gap-2">
        <Input aria-label="Quantidade comprada" inputMode="decimal" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} placeholder="Qtd." />
        <select aria-label="Unidade comprada" value={unidade} onChange={(e) => setUnidade(e.target.value)} className="h-11 rounded-lg border border-zinc-300 bg-cartao px-2 text-base">
          {UNIDADES_COMPRA.map((u) => <option key={u.valor} value={u.valor}>{u.valor}</option>)}
        </select>
        <Input aria-label="Preço pago" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="R$ pago" />
      </div>
      <p className="text-xs text-zinc-600">Como você compra: ex. 1 kg por R$ 6,00.</p>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      <div className="flex gap-2">
        <Button
          type="button"
          className="h-9"
          disabled={salvando}
          onClick={() =>
            iniciar(async () => {
              const r = await criarInsumoRapido({ nome, quantidade, unidade, preco });
              if ("erro" in r) return setErro(r.erro);
              setErro(undefined);
              setNome("");
              setQuantidade("");
              setPreco("");
              setAberto(false);
              aoCriar(r.insumo);
            })
          }
        >
          {salvando ? "Criando..." : "Criar e usar"}
        </Button>
        <Button type="button" variante="fantasma" className="h-9" onClick={() => setAberto(false)}>Cancelar</Button>
      </div>
    </div>
  );
}
