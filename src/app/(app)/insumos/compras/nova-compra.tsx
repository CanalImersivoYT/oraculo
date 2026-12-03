"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  custoReferencia,
  lerQuantidade,
  paraUnidadeBase,
  paraUnidadeExibicao,
  reaisParaCentavos,
  type UnidadeBase,
  type UnidadeCompra,
} from "@/lib/calculos";
import { formatarMoeda, formatarMoedaPrecisa } from "@/lib/formato";
import { cn } from "@/lib/utils";
import type { AlertaCusto } from "@/lib/custos";
import { registrarCompra } from "./actions";

export type IngredienteCompra = { id: string; nome: string; unidadeBase: UnidadeBase; quantidadeCompra: number; precoCompraCentavos: number };
type Linha = { chave: number; ingredienteId: string; quantidade: string; unidade: UnidadeCompra; preco: string };

const UNIDADES: Record<UnidadeBase, UnidadeCompra[]> = { g: ["kg", "g"], ml: ["L", "ml"], un: ["un"] };
let proxima = 1;

/** Linha já preenchida com a última compra: na maioria das vezes só o preço muda. */
function linhaDe(i: IngredienteCompra): Linha {
  const exib = paraUnidadeExibicao(i.quantidadeCompra, i.unidadeBase);
  return { chave: proxima++, ingredienteId: i.id, quantidade: String(exib.quantidade).replace(".", ","), unidade: exib.unidade, preco: "" };
}

export function NovaCompra({ ingredientes, hoje }: { ingredientes: IngredienteCompra[]; hoje: string }) {
  const porId = new Map(ingredientes.map((i) => [i.id, i]));
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [data, setData] = useState(hoje);
  const [fornecedor, setFornecedor] = useState("");
  const [busca, setBusca] = useState("");
  const [mensagem, setMensagem] = useState<{ tipo: "erro" | "ok"; texto: string }>();
  const [salvando, iniciar] = useTransition();
  const [alertas, setAlertas] = useState<AlertaCusto[]>([]);

  const naLista = new Set(linhas.map((l) => l.ingredienteId));
  const opcoes = ingredientes.filter((i) => !naLista.has(i.id) && i.nome.toLowerCase().includes(busca.trim().toLowerCase()));
  const mudar = (chave: number, campo: Partial<Linha>) => setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, ...campo } : l)));
  const total = linhas.reduce((s, l) => s + (reaisParaCentavos(l.preco) ?? 0), 0);

  function salvar() {
    setMensagem(undefined);
    setAlertas([]);
    iniciar(async () => {
      const r = await registrarCompra({ data, fornecedor, itens: linhas.map((l) => ({ ingredienteId: l.ingredienteId, quantidade: l.quantidade, unidade: l.unidade, preco: l.preco })) });
      if (r.erro) return setMensagem({ tipo: "erro", texto: r.erro });
      setLinhas([]);
      setFornecedor("");
      setAlertas(r.alertas ?? []);
      setMensagem({ tipo: "ok", texto: `Compra de ${formatarMoeda(total)} registrada. Os preços dos insumos foram atualizados.` });
    });
  }

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-semibold">Nova compra</h2>
        <p className="text-sm text-zinc-600">Escolha o que você comprou. A quantidade da última compra já vem preenchida: é só digitar o preço pago.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="busca">Adicionar insumo</Label>
        <Input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar pelo nome" />
        <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {opcoes.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => {
                setLinhas((ls) => [...ls, linhaDe(i)]);
                setBusca("");
                setMensagem(undefined);
              }}
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              + {i.nome}
            </button>
          ))}
          {opcoes.length === 0 && <p className="text-sm text-zinc-500">{ingredientes.length ? "Nenhum outro insumo com esse nome." : "Cadastre insumos primeiro."}</p>}
        </div>
      </div>

      {linhas.length > 0 && (
        <ul className="space-y-2" aria-label="Itens da compra">
          {linhas.map((l) => {
            const ing = porId.get(l.ingredienteId)!;
            const q = lerQuantidade(l.quantidade);
            const p = reaisParaCentavos(l.preco);
            const antes = custoReferencia(ing.precoCompraCentavos, ing.quantidadeCompra, ing.unidadeBase);
            const novo = q !== null && p !== null ? custoReferencia(p, paraUnidadeBase(q, l.unidade).quantidade, ing.unidadeBase) : null;
            const variacao = novo && antes.centavos > 0 ? ((novo.centavos - antes.centavos) / antes.centavos) * 100 : null;
            return (
              <li key={l.chave} className="rounded-lg border border-zinc-200 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="font-medium">{ing.nome}</p>
                  <button type="button" onClick={() => setLinhas((ls) => ls.filter((x) => x.chave !== l.chave))} className="h-7 w-7 rounded text-zinc-400 hover:bg-red-50 hover:text-red-700" aria-label={`Tirar ${ing.nome}`}>×</button>
                </div>
                <div className="grid grid-cols-[1fr_0.8fr_1.2fr] gap-2">
                  <Input aria-label={`Quantidade de ${ing.nome}`} inputMode="decimal" value={l.quantidade} onChange={(e) => mudar(l.chave, { quantidade: e.target.value })} />
                  <select
                    aria-label={`Unidade de ${ing.nome}`}
                    value={l.unidade}
                    onChange={(e) => mudar(l.chave, { unidade: e.target.value as UnidadeCompra })}
                    className="h-11 w-full rounded-lg border border-zinc-300 bg-cartao px-2 text-base"
                  >
                    {UNIDADES[ing.unidadeBase].map((u) => <option key={u}>{u}</option>)}
                  </select>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-zinc-500">R$</span>
                    <Input aria-label={`Preço pago por ${ing.nome}`} inputMode="decimal" value={l.preco} onChange={(e) => mudar(l.chave, { preco: e.target.value })} placeholder="pago" className="pl-9" />
                  </div>
                </div>
                <p className="mt-2 text-xs text-zinc-600">
                  Antes: {formatarMoedaPrecisa(antes.centavos)}/{antes.unidade}
                  {novo && (
                    <>
                      {" → agora "}
                      <span className="font-semibold text-zinc-900">{formatarMoedaPrecisa(novo.centavos)}/{novo.unidade}</span>
                      {variacao !== null && Math.abs(variacao) >= 0.1 && (
                        <span className={cn("ml-1 font-semibold", variacao > 0 ? "text-red-700" : "text-emerald-700")}>
                          {variacao > 0 ? "▲" : "▼"} {Math.abs(variacao).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
                        </span>
                      )}
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="data-compra">Data</Label>
          <Input id="data-compra" type="date" value={data} max={hoje} onChange={(e) => setData(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fornecedor">Onde comprou</Label>
          <Input id="fornecedor" value={fornecedor} onChange={(e) => setFornecedor(e.target.value)} maxLength={80} placeholder="Opcional" />
        </div>
      </div>

      {linhas.length > 0 && (
        <p className="flex justify-between rounded-lg bg-zinc-50 p-3 text-sm">
          <span className="text-zinc-600">Total da compra</span>
          <span className="text-lg font-bold">{formatarMoeda(total)}</span>
        </p>
      )}
      {mensagem && (
        <p role={mensagem.tipo === "erro" ? "alert" : "status"} className={cn("rounded-lg px-3 py-2 text-sm", mensagem.tipo === "erro" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800")}>
          {mensagem.texto}
        </p>
      )}
      {alertas.length > 0 && (
        <div role="alert" className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          <p className="font-semibold text-amber-900">⚠ {alertas.length === 1 ? "1 produto ficou" : `${alertas.length} produtos ficaram`} mais caro de fazer</p>
          <ul className="space-y-1.5">
            {alertas.map((a) => (
              <li key={a.nome} className="text-zinc-800">
                <strong>{a.nome}</strong>: custo {formatarMoeda(a.custoAntes)} → {formatarMoeda(a.custoAgora)} (▲ {formatarMoeda(a.custoAgora - a.custoAntes)}).
                {a.preco > 0 && <> Para manter o mesmo lucro, venda a <strong>{formatarMoeda(a.precoSugerido)}</strong> (hoje {formatarMoeda(a.preco)}).</>}
              </li>
            ))}
          </ul>
          <Link href="/produtos" className="inline-block font-medium text-amber-900 underline">Revisar preços em Produtos</Link>
        </div>
      )}
      <Button type="button" onClick={salvar} disabled={salvando || linhas.length === 0} className="w-full">
        {salvando ? "Registrando..." : "Registrar compra"}
      </Button>
    </Card>
  );
}

