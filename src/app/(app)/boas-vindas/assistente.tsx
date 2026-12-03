"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { InstalarApp } from "@/components/instalar-app";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { custoPor100, lerQuantidade, paraUnidadeBase, reaisParaCentavos, resultadoVenda, UNIDADES_COMPRA, type Canal, type UnidadeCompra } from "@/lib/calculos";
import { centavosParaCampo, formatarMoeda, formatarMoedaPrecisa } from "@/lib/formato";
import { MODELOS, type Modelo } from "@/lib/modelos";
import { cn } from "@/lib/utils";
import { concluirBoasVindas } from "./actions";

type LinhaInsumo = { nome: string; quantidade: string; unidade: UnidadeCompra; preco: string; usar: boolean };
type ItemProduto = { insumo: string; quantidade: string };

const campo = (n: number) => String(n).replace(".", ",");
const Passos = ({ atual }: { atual: number }) => (
  <ol className="flex items-center gap-2 text-xs text-zinc-500" aria-label="Passos">
    {["Seu negócio", "Seus insumos", "Primeiro produto"].map((p, i) => (
      <li key={p} className="flex items-center gap-2" aria-current={i === atual ? "step" : undefined}>
        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold", i <= atual ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-600")}>{i + 1}</span>
        <span className={cn("hidden sm:inline", i === atual && "font-medium text-zinc-900")}>{p}</span>
        {i < 2 && <span className="h-px w-4 bg-zinc-300 sm:w-8" aria-hidden />}
      </li>
    ))}
  </ol>
);

export function Assistente({ canais, nomeNegocio }: { canais: Canal[]; nomeNegocio: string }) {
  const [passo, setPasso] = useState(0);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [insumos, setInsumos] = useState<LinhaInsumo[]>([]);
  const [nomeProduto, setNomeProduto] = useState("");
  const [precoProduto, setPrecoProduto] = useState("");
  const [itens, setItens] = useState<ItemProduto[]>([]);
  const [erro, setErro] = useState<string>();
  const [pronto, setPronto] = useState(false);
  const [salvando, iniciar] = useTransition();
  // Cada passo começa do topo da tela (no celular o anterior terminava lá embaixo).
  useEffect(() => window.scrollTo({ top: 0 }), [passo]);

  function escolher(m: Modelo) {
    setModelo(m);
    setInsumos(m.insumos.map((i) => ({ nome: i.nome, quantidade: campo(i.quantidade), unidade: i.unidade, preco: centavosParaCampo(Math.round(i.preco * 100)), usar: true })));
    setNomeProduto(m.produto.nome);
    setPrecoProduto(centavosParaCampo(m.produto.preco * 100));
    setItens(m.produto.itens.map((i) => ({ insumo: i.insumo, quantidade: campo(i.quantidade) })));
    setPasso(1);
  }

  const mudarInsumo = (idx: number, c: Partial<LinhaInsumo>) => setInsumos((ls) => ls.map((l, i) => (i === idx ? { ...l, ...c } : l)));
  const usados = insumos.filter((i) => i.usar);
  const base = new Map(
    usados.flatMap((i) => {
      const q = lerQuantidade(i.quantidade);
      const p = reaisParaCentavos(i.preco);
      if (q === null || p === null) return [];
      const b = paraUnidadeBase(q, i.unidade);
      return [[i.nome, { unidade: b.unidadeBase, qtd: b.quantidade, preco: p }] as const];
    }),
  );
  const itensValidos = itens.filter((i) => base.has(i.insumo));
  const custo = Math.round(
    itensValidos.reduce((s, i) => {
      const b = base.get(i.insumo)!;
      return s + ((lerQuantidade(i.quantidade) ?? 0) * b.preco) / b.qtd;
    }, 0),
  );
  const preco = reaisParaCentavos(precoProduto) ?? 0;

  function salvar(comProduto: boolean) {
    setErro(undefined);
    iniciar(async () => {
      const r = await concluirBoasVindas({
        insumos: usados.map(({ nome, quantidade, unidade, preco }) => ({ nome, quantidade, unidade, preco })),
        produto: comProduto
          ? { nome: nomeProduto, preco: precoProduto, itens: itensValidos.map((i) => ({ insumo: i.insumo, quantidade: lerQuantidade(i.quantidade) ?? 0 })).filter((i) => i.quantidade > 0) }
          : null,
      });
      if (r.erro) return setErro(r.erro);
      setPronto(comProduto);
      setPasso(3);
    });
  }

  if (passo === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Passos atual={0} />
        <div>
          <h1 className="text-2xl font-semibold">Bem-vindo ao Oráculo{nomeNegocio ? `, ${nomeNegocio}` : ""}!</h1>
          <p className="mt-1 text-zinc-600">Em 3 minutos você vê quanto custa e quanto lucra no seu produto principal. O que você vende?</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {MODELOS.map((m) => (
            <button key={m.id} type="button" onClick={() => escolher(m)}
              className="rounded-xl border border-zinc-200 bg-cartao p-4 text-left shadow-sm transition hover:border-emerald-400 hover:shadow">
              <span className="text-3xl" aria-hidden>{m.emoji}</span>
              <span className="mt-2 block font-semibold">{m.rotulo}</span>
              <span className="block text-xs text-zinc-500">{m.insumos.length} insumos sugeridos</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-zinc-600">
          Vende outra coisa? <Link href="/insumos" className="font-medium text-emerald-700 underline">Comece cadastrando seus insumos</Link> ou{" "}
          <Link href="/painel" className="font-medium text-emerald-700 underline">pule por agora</Link>.
        </p>
      </div>
    );
  }

  if (passo === 1) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Passos atual={1} />
        <div>
          <h1 className="text-2xl font-semibold">O que você compra</h1>
          <p className="mt-1 text-zinc-600">
            Já deixamos preços médios de mercado. <strong>Troque pelo que você paga</strong> e desmarque o que não usa. Dá para ajustar tudo depois.
          </p>
        </div>
        <Card semEspaco>
          <ul className="divide-y divide-zinc-100">
            {insumos.map((i, idx) => {
              const q = lerQuantidade(i.quantidade);
              const p = reaisParaCentavos(i.preco);
              const b = q !== null ? paraUnidadeBase(q, i.unidade) : null;
              const cem = b && p !== null ? custoPor100(p, b.quantidade, b.unidadeBase) : null;
              return (
                <li key={i.nome} className={cn("space-y-2 px-4 py-3", !i.usar && "opacity-50")}>
                  <label className="flex items-center gap-3">
                    <input type="checkbox" checked={i.usar} onChange={(e) => mudarInsumo(idx, { usar: e.target.checked })} className="h-5 w-5 accent-emerald-600" />
                    <span className="flex-1 font-medium">{i.nome}</span>
                    {cem && i.usar && <span className="text-xs text-zinc-500">{formatarMoedaPrecisa(cem.centavos)} {cem.unidade === "un" ? "/un" : `a cada ${cem.unidade}`}</span>}
                  </label>
                  {i.usar && (
                    <div className="grid grid-cols-[1fr_1.1fr_1.2fr] gap-2 pl-8">
                      <Input aria-label={`Quantidade de ${i.nome}`} inputMode="decimal" value={i.quantidade} onChange={(e) => mudarInsumo(idx, { quantidade: e.target.value })} className="h-10" />
                      <select aria-label={`Unidade de ${i.nome}`} value={i.unidade} onChange={(e) => mudarInsumo(idx, { unidade: e.target.value as UnidadeCompra })}
                        className="h-10 rounded-lg border border-zinc-300 bg-cartao px-2 text-base">
                        {UNIDADES_COMPRA.map((u) => <option key={u.valor} value={u.valor}>{u.valor}</option>)}
                      </select>
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-zinc-500">R$</span>
                        <Input aria-label={`Preço pago em ${i.nome}`} inputMode="decimal" value={i.preco} onChange={(e) => mudarInsumo(idx, { preco: e.target.value })} className="h-10 pl-9" />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
        {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variante="fantasma" onClick={() => setPasso(0)}>← Voltar</Button>
          <Button type="button" disabled={usados.length === 0} onClick={() => setPasso(2)}>Continuar ({usados.length} insumos)</Button>
        </div>
      </div>
    );
  }

  if (passo === 2) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <Passos atual={2} />
        <div>
          <h1 className="text-2xl font-semibold">Seu primeiro produto</h1>
          <p className="mt-1 text-zinc-600">Ajuste o quanto vai de cada insumo e o preço. O lucro aparece na hora.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
          <Card className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bv-nome">Nome do produto</Label>
              <Input id="bv-nome" value={nomeProduto} onChange={(e) => setNomeProduto(e.target.value)} maxLength={80} />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-zinc-800">O que vai nele</legend>
              {itens.map((it, idx) => {
                const b = base.get(it.insumo);
                const q = lerQuantidade(it.quantidade);
                return (
                  <div key={it.insumo} className={cn("grid grid-cols-[1fr_6.5rem] items-center gap-2", !b && "hidden")}>
                    <div className="min-w-0">
                      <p className="truncate text-sm">{it.insumo}</p>
                      {b && q && <p className="text-xs text-zinc-500">{formatarMoeda(Math.round((q * b.preco) / b.qtd))}</p>}
                    </div>
                    <div className="relative">
                      <Input aria-label={`Quantidade de ${it.insumo} no produto`} inputMode="decimal" value={it.quantidade}
                        onChange={(e) => setItens((is) => is.map((x, i) => (i === idx ? { ...x, quantidade: e.target.value } : x)))} className="h-10 pr-9" />
                      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-zinc-500">{b?.unidade}</span>
                    </div>
                  </div>
                );
              })}
            </fieldset>
            <div className="space-y-1.5">
              <Label htmlFor="bv-preco">Preço de venda (R$)</Label>
              <Input id="bv-preco" inputMode="decimal" value={precoProduto} onChange={(e) => setPrecoProduto(e.target.value)} />
            </div>
          </Card>
          <Card className="space-y-3">
            <div>
              <p className="text-sm text-zinc-600">Custo para fazer</p>
              <p className="text-3xl font-bold" data-testid="bv-custo">{formatarMoeda(custo)}</p>
            </div>
            <ul className="divide-y divide-zinc-100 text-sm">
              {canais.map((c) => {
                const r = resultadoVenda(preco, custo, c);
                return (
                  <li key={c.nome} className="flex items-center justify-between py-2">
                    <span>Sobra no {c.nome}</span>
                    <span className={cn("font-semibold", r.lucro < 0 ? "text-red-700" : "text-emerald-700")}>
                      {formatarMoeda(Math.round(r.lucro))} <span className="font-normal text-zinc-500">({Math.round(r.margem)}%)</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-zinc-500">Já descontado o custo dos insumos e a taxa de cada canal. As taxas você ajusta em Ajustes.</p>
          </Card>
        </div>
        {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variante="fantasma" onClick={() => setPasso(1)}>← Voltar</Button>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variante="secundario" disabled={salvando} onClick={() => salvar(false)}>Salvar só os insumos</Button>
            <Button type="button" disabled={salvando} onClick={() => salvar(true)}>{salvando ? "Salvando..." : "Salvar e concluir"}</Button>
          </div>
        </div>
      </div>
    );
  }

  const ifood = canais.find((c) => c.nome.toLowerCase().includes("ifood")) ?? canais[0];
  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <p className="text-5xl" aria-hidden>🎉</p>
      <h1 className="text-2xl font-semibold">Pronto, tudo configurado!</h1>
      {pronto && ifood ? (
        <p className="text-zinc-700">
          <strong>{nomeProduto}</strong> custa {formatarMoeda(custo)} para fazer. Vendendo a {formatarMoeda(preco)} no {ifood.nome}, sobram{" "}
          <strong className="text-emerald-700">{formatarMoeda(Math.round(resultadoVenda(preco, custo, ifood).lucro))}</strong>.
        </p>
      ) : (
        <p className="text-zinc-700">{usados.length} insumos salvos em Meus insumos{modelo ? ` (${modelo.rotulo})` : ""}.</p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Link href="/pedidos" className="rounded-lg bg-emerald-600 px-4 py-3 font-medium text-white hover:bg-marca-escura">Lançar o primeiro pedido</Link>
        <Link href="/produtos/novo" className="rounded-lg border border-zinc-300 bg-cartao px-4 py-3 font-medium hover:bg-zinc-50">Cadastrar outro produto</Link>
      </div>
      <Link href="/painel" className="inline-block text-sm text-emerald-700 underline">Ir para o painel</Link>
      <Card className="space-y-2 text-left">
        <p className="font-semibold">Dica: instale no celular</p>
        <InstalarApp />
      </Card>
    </div>
  );
}
