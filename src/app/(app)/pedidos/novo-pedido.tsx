"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reaisParaCentavos } from "@/lib/calculos";
import { centavosParaCampo, formatarMoeda } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { desfazerPedido, registrarPedido } from "./actions";

export type ProdutoVenda = { id: string; nome: string; precoCentavos: number; custoCentavos: number; vendidos30: number };
export type CanalVenda = { id: string; nome: string; taxaPercentual: number; taxaFixaCentavos: number };
type ItemCarrinho = { produtoId: string; quantidade: number; preco: string };
type UltimoPedido = { canalId: string; itens: { produtoId: string; quantidade: number; precoCentavos: number }[] } | null;
const CHAVE_CANAL = "oraculo-ultimo-canal";

export function NovoPedido({ produtos, canais, ultimoPedido }: { produtos: ProdutoVenda[]; canais: CanalVenda[]; ultimoPedido: UltimoPedido }) {
  const [canalId, setCanalIdBruto] = useState(canais[0]?.id ?? "");
  const [busca, setBusca] = useState("");
  const [registrado, setRegistrado] = useState<string | null>(null); // id do último pedido, para o "Desfazer"
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [desconto, setDesconto] = useState("");
  const [entrega, setEntrega] = useState("");
  const [observacao, setObservacao] = useState("");
  const [outroHorario, setOutroHorario] = useState(false);
  const [dataLocal, setDataLocal] = useState("");
  const [mensagem, setMensagem] = useState<{ tipo: "erro" | "ok"; texto: string }>();
  const [salvando, iniciar] = useTransition();

  // Lembra o canal usado por último neste aparelho.
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const salvo = localStorage.getItem(CHAVE_CANAL);
        if (salvo && canais.some((c) => c.id === salvo)) setCanalIdBruto(salvo);
      } catch {}
    });
  }, [canais]);
  const setCanalId = (id: string) => {
    setCanalIdBruto(id);
    try {
      localStorage.setItem(CHAVE_CANAL, id);
    } catch {}
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const porId = new Map(produtos.map((p) => [p.id, p]));
  // Mais vendidos primeiro; busca quando a lista é grande.
  const ordenados = [...produtos].sort((a, b) => b.vendidos30 - a.vendidos30 || a.nome.localeCompare(b.nome));
  const termo = busca.trim().toLowerCase();
  const visiveis = termo ? ordenados.filter((p) => p.nome.toLowerCase().includes(termo)) : ordenados;
  const naSacola = new Map(carrinho.map((i) => [i.produtoId, i.quantidade]));
  const repetiveis = ultimoPedido?.itens.filter((i) => porId.has(i.produtoId)) ?? [];

  function repetirUltimo() {
    if (!ultimoPedido) return;
    if (canais.some((c) => c.id === ultimoPedido.canalId)) setCanalId(ultimoPedido.canalId);
    setCarrinho(repetiveis.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade, preco: centavosParaCampo(i.precoCentavos) })));
    setMensagem(undefined);
  }
  const canal = canais.find((c) => c.id === canalId);

  function adicionar(p: ProdutoVenda) {
    setMensagem(undefined);
    setCarrinho((c) => {
      const existe = c.find((i) => i.produtoId === p.id);
      if (existe) return c.map((i) => (i.produtoId === p.id ? { ...i, quantidade: Math.min(i.quantidade + 1, 999) } : i));
      return [...c, { produtoId: p.id, quantidade: 1, preco: centavosParaCampo(p.precoCentavos) }];
    });
  }
  const mudarQtd = (id: string, delta: number) =>
    setCarrinho((c) => c.flatMap((i) => (i.produtoId !== id ? [i] : i.quantidade + delta <= 0 ? [] : [{ ...i, quantidade: i.quantidade + delta }])));
  const mudarPreco = (id: string, preco: string) => setCarrinho((c) => c.map((i) => (i.produtoId === id ? { ...i, preco } : i)));

  // Prévia (o valor oficial é calculado no servidor ao registrar)
  const subtotal = carrinho.reduce((s, i) => s + i.quantidade * (reaisParaCentavos(i.preco) ?? 0), 0);
  const custo = carrinho.reduce((s, i) => s + i.quantidade * (porId.get(i.produtoId)?.custoCentavos ?? 0), 0);
  const descontoC = Math.min(reaisParaCentavos(desconto) ?? 0, subtotal);
  const total = subtotal - descontoC;
  const taxa = canal && total > 0 ? Math.round((total * canal.taxaPercentual) / 100) + canal.taxaFixaCentavos : 0;
  const entregaC = reaisParaCentavos(entrega) ?? 0;
  const lucro = total - taxa - custo - entregaC;

  function registrar() {
    setMensagem(undefined);
    iniciar(async () => {
      const r = await registrarPedido({
        canalId,
        dataLocal: outroHorario ? dataLocal : "",
        desconto,
        entrega,
        observacao,
        itens: carrinho.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade, preco: i.preco })),
      });
      if (r.erro) return setMensagem({ tipo: "erro", texto: r.erro });
      setRegistrado(r.id ?? null);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setRegistrado(null), 10000);
      setCarrinho([]);
      setDesconto("");
      setEntrega("");
      setObservacao("");
      setMensagem({ tipo: "ok", texto: `Pedido de ${formatarMoeda(total)} registrado.` });
    });
  }

  if (produtos.length === 0) {
    return (
      <Card className="text-sm text-zinc-600">
        Para lançar pedidos, cadastre seus produtos com preço em{" "}
        <Link href="/produtos" className="font-medium text-emerald-700 underline">Produtos</Link>.
      </Card>
    );
  }

  return (
    <Card className="space-y-4">
      <h2 className="font-semibold">Novo pedido</h2>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-zinc-800">Canal</legend>
        <div className="flex flex-wrap gap-2">
          {canais.map((c) => (
            <label
              key={c.id}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-emerald-600",
                c.id === canalId ? "border-emerald-600 bg-emerald-600 text-white" : "border-zinc-300 bg-cartao text-zinc-800",
              )}
            >
              <input type="radio" name="canal" value={c.id} checked={c.id === canalId} onChange={() => setCanalId(c.id)} className="sr-only" />
              {c.nome}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-zinc-800">Toque para adicionar</p>
          {carrinho.length === 0 && repetiveis.length > 0 && (
            <button type="button" onClick={repetirUltimo} className="rounded-md px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
              ↻ Repetir último pedido
            </button>
          )}
        </div>
        {produtos.length > 8 && (
          <Input aria-label="Buscar produto" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto..." className="h-10" />
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {visiveis.map((p, idx) => {
            const qtd = naSacola.get(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => adicionar(p)}
                className={cn(
                  "relative min-h-16 rounded-xl border p-3 text-left transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-emerald-600",
                  qtd ? "border-emerald-500 bg-emerald-50" : "border-zinc-200 bg-zinc-50 hover:border-emerald-400 hover:bg-emerald-50",
                )}
              >
                {qtd && <span className="absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white">{qtd}</span>}
                <span className="block truncate font-medium">{p.nome}</span>
                <span className="flex items-center justify-between text-xs text-zinc-500">
                  {formatarMoeda(p.precoCentavos)}
                  {!termo && idx < 3 && p.vendidos30 > 0 && <span className="text-amber-700">★ top</span>}
                </span>
              </button>
            );
          })}
          {visiveis.length === 0 && <p className="col-span-full text-sm text-zinc-500">Nenhum produto com esse nome.</p>}
        </div>
      </div>

      {carrinho.length > 0 && (
        <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200" aria-label="Itens do pedido">
          {carrinho.map((i) => {
            const p = porId.get(i.produtoId)!;
            return (
              <li key={i.produtoId} className="flex items-center gap-2 p-2">
                <div className="flex items-center">
                  <button type="button" onClick={() => mudarQtd(i.produtoId, -1)} className="h-9 w-9 rounded-md text-lg hover:bg-zinc-100" aria-label={`Diminuir ${p.nome}`}>−</button>
                  <span className="w-7 text-center font-semibold" aria-label={`Quantidade de ${p.nome}`}>{i.quantidade}</span>
                  <button type="button" onClick={() => mudarQtd(i.produtoId, 1)} className="h-9 w-9 rounded-md text-lg hover:bg-zinc-100" aria-label={`Aumentar ${p.nome}`}>+</button>
                </div>
                <span className="min-w-0 flex-1 truncate text-sm">{p.nome}</span>
                <div className="relative w-24">
                  <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-xs text-zinc-500">R$</span>
                  <Input
                    aria-label={`Preço unitário de ${p.nome}`}
                    inputMode="decimal"
                    value={i.preco}
                    onChange={(e) => mudarPreco(i.produtoId, e.target.value)}
                    className="h-9 pl-7 text-sm"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="desconto">Desconto (R$)</Label>
          <Input id="desconto" inputMode="decimal" value={desconto} onChange={(e) => setDesconto(e.target.value)} placeholder="0,00" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="entrega">Custo de entrega (R$)</Label>
          <Input id="entrega" inputMode="decimal" value={entrega} onChange={(e) => setEntrega(e.target.value)} placeholder="0,00" aria-describedby="entrega-ajuda" />
          <p id="entrega-ajuda" className="text-xs text-zinc-500">O que você paga ao motoboy</p>
        </div>
        <div className="col-span-2 space-y-1.5 sm:col-span-1">
          <Label htmlFor="observacao">Observação</Label>
          <Input id="observacao" value={observacao} onChange={(e) => setObservacao(e.target.value)} maxLength={200} placeholder="Opcional" />
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input type="checkbox" checked={outroHorario} onChange={(e) => setOutroHorario(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
          Foi em outro dia ou horário
        </label>
        {outroHorario && (
          <Input type="datetime-local" aria-label="Data e hora do pedido" value={dataLocal} onChange={(e) => setDataLocal(e.target.value)} />
        )}
      </div>

      {carrinho.length > 0 && (
        <dl className="grid grid-cols-2 gap-y-1 rounded-lg bg-zinc-50 p-3 text-sm">
          <dt className="text-zinc-600">Total</dt>
          <dd className="text-right text-lg font-bold">{formatarMoeda(total)}</dd>
          <dt className="text-zinc-600">Taxa {canal?.nome}</dt>
          <dd className="text-right text-zinc-700">− {formatarMoeda(taxa)}</dd>
          <dt className="text-zinc-600">Custo dos produtos</dt>
          <dd className="text-right text-zinc-700">− {formatarMoeda(custo)}</dd>
          {entregaC > 0 && (
            <>
              <dt className="text-zinc-600">Entrega</dt>
              <dd className="text-right text-zinc-700">− {formatarMoeda(entregaC)}</dd>
            </>
          )}
          <dt className="font-medium">Lucro do pedido</dt>
          <dd className={cn("text-right font-semibold", lucro < 0 ? "text-red-700" : "text-emerald-700")}>{formatarMoeda(lucro)}</dd>
        </dl>
      )}

      {mensagem && (
        <p
          role={mensagem.tipo === "erro" ? "alert" : "status"}
          className={cn("rounded-lg px-3 py-2 text-sm", mensagem.tipo === "erro" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800")}
        >
          {mensagem.texto}
          {mensagem.tipo === "ok" && registrado && (
            <button
              type="button"
              className="ml-2 font-semibold underline"
              onClick={() => {
                const id = registrado;
                setRegistrado(null);
                iniciar(async () => {
                  const r = await desfazerPedido(id);
                  setMensagem(r.erro ? { tipo: "erro", texto: r.erro } : { tipo: "ok", texto: "Pedido desfeito." });
                });
              }}
            >
              Desfazer
            </button>
          )}
        </p>
      )}
      <Button type="button" onClick={registrar} disabled={salvando || carrinho.length === 0 || !canalId} className="w-full">
        {salvando ? "Registrando..." : "Registrar pedido"}
      </Button>
    </Card>
  );
}
