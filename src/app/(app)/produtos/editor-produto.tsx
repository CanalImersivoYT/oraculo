"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { custoProduto, lerQuantidade, precoParaLucro, precoParaMargem, reaisParaCentavos, resultadoVenda, type Canal } from "@/lib/calculos";
import { centavosParaCampo, formatarMoeda } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { JanelaNovoInsumo, type InsumoCriado } from "@/components/novo-insumo-rapido";
import { salvarProduto } from "./actions";
import type { IngredienteOpcao } from "./dados";

type Linha = { chave: number; ingredienteId: string; quantidade: string };
type Inicial = { id: string; nome: string; categoria: string; preco: string; custoManual: string; itens: { ingredienteId: string; quantidade: number }[] };
type Props = { ingredientes: IngredienteOpcao[]; canais: Canal[]; inicial?: Inicial };

let proximaChave = 1;
const novaLinha = (ingredienteId = "", quantidade = ""): Linha => ({ chave: proximaChave++, ingredienteId, quantidade });
const formatarMargem = (m: number) => `${m.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

export function EditorProduto({ ingredientes: insumosIniciais, canais, inicial }: Props) {
  // Insumos criados nesta tela pela janela; o resto vem sempre atualizado do servidor.
  const [criados, setCriados] = useState<IngredienteOpcao[]>([]);
  const ingredientes = [...insumosIniciais, ...criados.filter((c) => !insumosIniciais.some((i) => i.id === c.id))].sort((a, b) =>
    a.nome.localeCompare(b.nome),
  );
  const [modo, setModo] = useState<"ficha" | "rapido">(inicial && inicial.itens.length === 0 && inicial.custoManual ? "rapido" : "ficha");
  const [custoManual, setCustoManual] = useState(inicial?.custoManual ?? "");
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [categoria, setCategoria] = useState(inicial?.categoria ?? "");
  const [preco, setPreco] = useState(inicial?.preco ?? "");
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    inicial?.itens.length
      ? inicial.itens.map((i) => novaLinha(i.ingredienteId, String(i.quantidade).replace(".", ",")))
      : [novaLinha()],
  );
  const [margemDesejada, setMargemDesejada] = useState("30");
  const [tipoMeta, setTipoMeta] = useState<"pct" | "reais">("pct");
  const [lucroDesejado, setLucroDesejado] = useState("");
  // Linha que pediu o cadastro de insumo novo (null = janela fechada; 0 = botão geral)
  const [janelaPara, setJanelaPara] = useState<number | null>(null);
  const [erro, setErro] = useState<string>();
  const [salvando, iniciarSalvar] = useTransition();

  const porId = new Map(ingredientes.map((i) => [i.id, i]));
  const itensValidos = linhas.flatMap((l) => {
    const ing = porId.get(l.ingredienteId);
    const q = lerQuantidade(l.quantidade);
    return ing && q ? [{ ing, q }] : [];
  });
  const custo =
    modo === "rapido"
      ? (reaisParaCentavos(custoManual) ?? 0)
      : custoProduto(
          itensValidos.map(({ ing, q }) => ({ quantidade: q, precoCompraCentavos: ing.precoCompraCentavos, quantidadeCompra: ing.quantidadeCompra })),
        );
  const precoCentavos = reaisParaCentavos(preco);
  const margemNum = lerQuantidade(margemDesejada) ?? 0;
  const lucroCentavos = reaisParaCentavos(lucroDesejado);

  function usarInsumoNovo(novo: InsumoCriado) {
    setCriados((cs) => [...cs, novo]);
    setLinhas((ls) => {
      const alvo = ls.find((l) => l.chave === janelaPara) ?? ls.find((l) => !l.ingredienteId);
      return alvo ? ls.map((l) => (l.chave === alvo.chave ? { ...l, ingredienteId: novo.id } : l)) : [...ls, novaLinha(novo.id)];
    });
  }

  const atualizar = (chave: number, campo: "ingredienteId" | "quantidade", valor: string) =>
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, [campo]: valor } : l)));

  function salvar() {
    setErro(undefined);
    const preenchidas = modo === "rapido" ? [] : linhas.filter((l) => l.ingredienteId || l.quantidade.trim());
    const itens: { ingrediente_id: string; quantidade: number }[] = [];
    if (modo === "rapido" && reaisParaCentavos(custoManual) === null) return setErro("Digite o custo do produto, ex.: 8,50.");
    for (const l of preenchidas) {
      const q = lerQuantidade(l.quantidade);
      if (!l.ingredienteId) return setErro("Escolha o insumo em todas as linhas.");
      if (q === null) return setErro(`Quantidade inválida para ${porId.get(l.ingredienteId)?.nome}.`);
      itens.push({ ingrediente_id: l.ingredienteId, quantidade: q });
    }
    iniciarSalvar(async () => {
      const r = await salvarProduto({ id: inicial?.id ?? null, nome, categoria, preco, itens, custoManual: modo === "rapido" ? custoManual : "" });
      if (r?.erro) setErro(r.erro);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
      <Card className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do produto</Label>
          <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: X-Bacon" maxLength={80} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="categoria">Categoria (opcional)</Label>
          <Input id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ex.: Lanches, Bebidas" maxLength={40} />
        </div>

        <div role="radiogroup" aria-label="Como calcular o custo" className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-sm">
          {([["ficha", "Montar com insumos"], ["rapido", "Custo rápido"]] as const).map(([v, r]) => (
            <button key={v} type="button" role="radio" aria-checked={modo === v} onClick={() => setModo(v)}
              className={cn("rounded-md px-3 py-2", modo === v ? "bg-cartao font-medium shadow-sm" : "text-zinc-600")}>
              {r}
            </button>
          ))}
        </div>

        {modo === "rapido" ? (
          <div className="space-y-1.5">
            <Label htmlFor="custo-manual">Quanto custa fazer este produto (R$)</Label>
            <Input id="custo-manual" inputMode="decimal" value={custoManual} onChange={(e) => setCustoManual(e.target.value)} placeholder="Ex.: 8,50" />
            <p className="text-xs text-zinc-500">Bom para começar rápido. Com a ficha de insumos o custo se atualiza sozinho quando você registra compras.</p>
          </div>
        ) : (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-zinc-800">Ficha técnica: o que vai no produto</legend>
          {ingredientes.length === 0 && (
            <p className="text-sm text-zinc-600">
              Você ainda não tem insumos. Crie aqui embaixo ou em <Link href="/insumos" className="text-emerald-700 underline">Meus insumos</Link>. Ou use o Custo rápido.
            </p>
          )}
          {linhas.map((l, idx) => {
            const ing = porId.get(l.ingredienteId);
            const q = lerQuantidade(l.quantidade);
            const custoLinha = ing && q ? (q * ing.precoCompraCentavos) / ing.quantidadeCompra : null;
            return (
              <div key={l.chave} className="rounded-lg border border-zinc-200 p-2">
                <div className="grid grid-cols-[1fr_6.5rem_auto] items-center gap-2">
                  <select
                    aria-label={`Insumo ${idx + 1}`}
                    value={l.ingredienteId}
                    onChange={(e) => (e.target.value === "__novo" ? setJanelaPara(l.chave) : atualizar(l.chave, "ingredienteId", e.target.value))}
                    className="h-11 min-w-0 rounded-lg border border-zinc-300 bg-cartao px-2 text-base"
                  >
                    <option value="">Escolha...</option>
                    <option value="__novo">+ Cadastrar insumo novo</option>
                    {ingredientes.map((i) => (
                      <option key={i.id} value={i.id}>{i.nome}{i.ehPreparo ? " (receita)" : ""}</option>
                    ))}
                  </select>
                  <div className="relative">
                    <Input
                      aria-label={`Quantidade do insumo ${idx + 1}`}
                      inputMode="decimal"
                      value={l.quantidade}
                      onChange={(e) => atualizar(l.chave, "quantidade", e.target.value)}
                      placeholder="Qtd."
                      className="pr-9"
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-zinc-500">
                      {ing?.unidadeBase ?? ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLinhas((ls) => (ls.length > 1 ? ls.filter((x) => x.chave !== l.chave) : [novaLinha()]))}
                    className="h-11 w-9 rounded-lg text-xl text-zinc-400 hover:bg-zinc-100 hover:text-red-600"
                    aria-label={`Remover insumo ${idx + 1}`}
                  >
                    ×
                  </button>
                </div>
                {custoLinha !== null && <p className="mt-1 pl-1 text-xs text-zinc-500">custa {formatarMoeda(Math.round(custoLinha))}</p>}
              </div>
            );
          })}
          <Button type="button" variante="secundario" onClick={() => setLinhas((ls) => [...ls, novaLinha()])} className="w-full">
            + Adicionar insumo
          </Button>
          <button type="button" onClick={() => setJanelaPara(0)} className="w-full rounded-lg border border-dashed border-emerald-400 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
            + Cadastrar insumo novo
          </button>
          <JanelaNovoInsumo aberta={janelaPara !== null} aoFechar={() => setJanelaPara(null)} aoCriar={usarInsumoNovo} />
        </fieldset>
        )}
      </Card>

      <div className="space-y-4">
        <Card>
          <p className="text-sm text-zinc-600">Custo do produto</p>
          <p className="text-3xl font-bold" aria-live="polite">{formatarMoeda(Math.round(custo))}</p>
        </Card>

        <Card className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="preco">Preço de venda (R$)</Label>
            <Input id="preco" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="Ex.: 29,90" />
          </div>
          {precoCentavos !== null && precoCentavos > 0 && (
            <table className="w-full text-sm">
              <caption className="sr-only">Lucro por canal de venda</caption>
              <thead>
                <tr className="text-left text-xs text-zinc-500">
                  <th className="pb-1 font-normal">Canal</th>
                  <th className="pb-1 text-right font-normal">Taxa</th>
                  <th className="pb-1 text-right font-normal">Lucro</th>
                  <th className="pb-1 text-right font-normal">Margem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {canais.map((c) => {
                  const r = resultadoVenda(precoCentavos, custo, c);
                  const ruim = r.lucro < 0;
                  const apertado = !ruim && r.margem < 10;
                  return (
                    <tr key={c.nome}>
                      <td className="py-2">{c.nome}</td>
                      <td className="py-2 text-right text-zinc-600">{formatarMoeda(Math.round(r.taxa))}</td>
                      <td className={cn("py-2 text-right font-semibold", ruim ? "text-red-700" : apertado ? "text-amber-700" : "text-emerald-700")}>
                        {ruim ? "Prejuízo " : ""}{formatarMoeda(Math.round(r.lucro))}
                      </td>
                      <td className={cn("py-2 text-right", ruim ? "text-red-700" : apertado ? "text-amber-700" : "text-zinc-700")}>{formatarMargem(r.margem)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Label htmlFor="margem">Quero lucrar</Label>
            <div className="flex items-center gap-2">
              <div role="radiogroup" aria-label="Lucro em porcentagem ou em reais" className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1 text-sm">
                {([["pct", "%"], ["reais", "R$"]] as const).map(([v, r]) => (
                  <button key={v} type="button" role="radio" aria-checked={tipoMeta === v} onClick={() => setTipoMeta(v)}
                    className={cn("rounded-md px-3 py-1.5", tipoMeta === v ? "bg-cartao font-medium shadow-sm" : "text-zinc-600")}>
                    {r}
                  </button>
                ))}
              </div>
              {tipoMeta === "pct" ? (
                <div className="relative w-24">
                  <Input id="margem" aria-label="Lucro em % do preço" inputMode="decimal" value={margemDesejada} onChange={(e) => setMargemDesejada(e.target.value)} className="pr-7" />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-zinc-500">%</span>
                </div>
              ) : (
                <div className="relative w-28">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-zinc-500">R$</span>
                  <Input id="margem" aria-label="Lucro em reais por venda" inputMode="decimal" value={lucroDesejado} onChange={(e) => setLucroDesejado(e.target.value)} placeholder="10,00" className="pl-9" />
                </div>
              )}
            </div>
          </div>
          <p className="-mt-1 text-xs text-zinc-500">{tipoMeta === "pct" ? "Quanto do preço sobra para você." : "Quanto você quer ganhar limpo em cada venda."}</p>
          <ul className="divide-y divide-zinc-100 text-sm">
            {canais.map((c) => {
              const sugerido = custo <= 0 ? null : tipoMeta === "pct" ? precoParaMargem(custo, margemNum, c) : lucroCentavos !== null ? precoParaLucro(custo, lucroCentavos, c) : null;
              return (
                <li key={c.nome} className="flex items-center justify-between gap-2 py-2">
                  <span>Preço no {c.nome}</span>
                  {sugerido === null ? (
                    <span className="text-zinc-500">{custo > 0 ? (tipoMeta === "reais" ? "digite o lucro" : "margem impossível") : modo === "rapido" ? "digite o custo" : "monte a ficha"}</span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <strong>{formatarMoeda(sugerido)}</strong>
                      <button
                        type="button"
                        onClick={() => setPreco(centavosParaCampo(sugerido))}
                        className="rounded-md px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                        aria-label={`Usar ${formatarMoeda(sugerido)} como preço`}
                      >
                        usar
                      </button>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-zinc-500">Margem abaixo de 10% aparece em amarelo. Margem é o que sobra para você depois do custo dos insumos e da taxa do canal.</p>
        </Card>

        {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
        <Button type="button" onClick={salvar} disabled={salvando} className="w-full">
          {salvando ? "Salvando..." : inicial ? "Salvar alterações" : "Salvar produto"}
        </Button>
      </div>
    </div>
  );
}
