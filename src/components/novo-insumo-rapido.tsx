"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { criarInsumoRapido } from "@/app/(app)/insumos/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { custoPor100, custoReferencia, lerQuantidade, paraUnidadeBase, reaisParaCentavos, UNIDADES_COMPRA, type UnidadeCompra } from "@/lib/calculos";
import { formatarMoedaPrecisa } from "@/lib/formato";

export type InsumoCriado = Extract<Awaited<ReturnType<typeof criarInsumoRapido>>, { insumo: unknown }>["insumo"];

/**
 * Janela rápida para cadastrar um insumo que ainda não existe, com os mesmos campos da aba Meus insumos.
 * Abre por cima da tela (no celular, sobe de baixo) e, ao salvar, devolve o insumo para já usar.
 */
export function JanelaNovoInsumo({ aberta, aoFechar, aoCriar }: { aberta: boolean; aoFechar: () => void; aoCriar: (i: InsumoCriado) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [nome, setNome] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [unidade, setUnidade] = useState<UnidadeCompra>("kg");
  const [preco, setPreco] = useState("");
  const [erro, setErro] = useState<string>();
  const [salvando, iniciar] = useTransition();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  const q = lerQuantidade(quantidade);
  const p = reaisParaCentavos(preco);
  const base = q !== null ? paraUnidadeBase(q, unidade) : null;
  const previa = base && p !== null ? { ref: custoReferencia(p, base.quantidade, base.unidadeBase), cem: custoPor100(p, base.quantidade, base.unidadeBase) } : null;

  function limpar() {
    setNome("");
    setQuantidade("");
    setPreco("");
    setErro(undefined);
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    iniciar(async () => {
      const r = await criarInsumoRapido({ nome, quantidade, unidade, preco });
      if ("erro" in r) return setErro(r.erro);
      limpar();
      aoCriar(r.insumo);
      aoFechar();
    });
  }

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()}
      aria-labelledby="titulo-novo-insumo"
      className="m-0 mt-auto w-full max-w-none rounded-t-2xl bg-cartao p-0 text-zinc-900 backdrop:bg-black/50 sm:m-auto sm:max-w-md sm:rounded-2xl"
    >
      <form onSubmit={salvar} className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="titulo-novo-insumo" className="text-lg font-semibold">Cadastrar insumo novo</h2>
          <button type="button" onClick={aoFechar} aria-label="Fechar" className="h-9 w-9 rounded-lg text-xl text-zinc-500 hover:bg-zinc-100">×</button>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="novo-insumo-nome">Insumo</Label>
          <Input id="novo-insumo-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Carne moída, Pão brioche" maxLength={80} autoFocus />
        </div>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-zinc-800">Como você compra</legend>
          <div className="grid grid-cols-[1fr_1.4fr] gap-2">
            <Input aria-label="Quantidade comprada" inputMode="decimal" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} placeholder="Qtd. ex.: 1" />
            <select aria-label="Unidade comprada" value={unidade} onChange={(e) => setUnidade(e.target.value as UnidadeCompra)}
              className="h-11 w-full rounded-lg border border-zinc-300 bg-cartao px-3 text-base">
              {UNIDADES_COMPRA.map((u) => <option key={u.valor} value={u.valor}>{u.rotulo}</option>)}
            </select>
          </div>
        </fieldset>
        <div className="space-y-1.5">
          <Label htmlFor="novo-insumo-preco">Preço pago (R$)</Label>
          <Input id="novo-insumo-preco" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="Ex.: 45,90" />
        </div>
        <p aria-live="polite" className="min-h-5 text-sm font-medium text-emerald-700">
          {previa && <>Custo: {formatarMoedaPrecisa(previa.cem.centavos)} a cada {previa.cem.unidade}{previa.cem.unidade !== "un" && ` (${formatarMoedaPrecisa(previa.ref.centavos)}/${previa.ref.unidade})`}</>}
        </p>
        {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variante="secundario" onClick={aoFechar}>Cancelar</Button>
          <Button type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Salvar e usar"}</Button>
        </div>
      </form>
    </dialog>
  );
}
