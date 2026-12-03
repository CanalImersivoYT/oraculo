"use client";

import { useState, useTransition } from "react";
import { JanelaNovoInsumo } from "@/components/novo-insumo-rapido";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { custoProduto, custoReferencia, lerQuantidade, paraUnidadeBase, UNIDADES_COMPRA, type UnidadeBase, type UnidadeCompra } from "@/lib/calculos";
import { formatarMoeda, formatarMoedaPrecisa } from "@/lib/formato";
import { salvarPreparo } from "./actions";

export type InsumoOpcao = { id: string; nome: string; unidadeBase: UnidadeBase; quantidadeCompra: number; precoCompraCentavos: number };
type Linha = { chave: number; ingredienteId: string; quantidade: string };
type Inicial = { id: string; nome: string; rendimento: string; unidade: UnidadeCompra; itens: { ingredienteId: string; quantidade: number }[] };

let proxima = 1;
const novaLinha = (ingredienteId = "", quantidade = ""): Linha => ({ chave: proxima++, ingredienteId, quantidade });

export function EditorPreparo({ insumos: iniciais, inicial }: { insumos: InsumoOpcao[]; inicial?: Inicial }) {
  const [criados, setCriados] = useState<InsumoOpcao[]>([]);
  const insumos = [...iniciais, ...criados.filter((c) => !iniciais.some((i) => i.id === c.id))].sort((a, b) => a.nome.localeCompare(b.nome));
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [rendimento, setRendimento] = useState(inicial?.rendimento ?? "");
  const [unidade, setUnidade] = useState<UnidadeCompra>(inicial?.unidade ?? "kg");
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    inicial?.itens.length ? inicial.itens.map((i) => novaLinha(i.ingredienteId, String(i.quantidade).replace(".", ","))) : [novaLinha(), novaLinha()],
  );
  const [msg, setMsg] = useState<{ erro?: string; ok?: string }>({});
  const [salvando, iniciar] = useTransition();
  const [janelaPara, setJanelaPara] = useState<number | null>(null);

  const porId = new Map(insumos.map((i) => [i.id, i]));
  const validos = linhas.flatMap((l) => {
    const ing = porId.get(l.ingredienteId);
    const q = lerQuantidade(l.quantidade);
    return ing && q ? [{ ing, q }] : [];
  });
  const custo = custoProduto(validos.map(({ ing, q }) => ({ quantidade: q, precoCompraCentavos: ing.precoCompraCentavos, quantidadeCompra: ing.quantidadeCompra })));
  const rend = lerQuantidade(rendimento);
  const base = rend ? paraUnidadeBase(rend, unidade) : null;
  const porUnidade = base && custo > 0 ? custoReferencia(custo, base.quantidade, base.unidadeBase) : null;

  const atualizar = (chave: number, campo: "ingredienteId" | "quantidade", valor: string) =>
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, [campo]: valor } : l)));

  function salvar() {
    setMsg({});
    const itens: { ingrediente_id: string; quantidade: number }[] = [];
    for (const l of linhas.filter((l) => l.ingredienteId || l.quantidade.trim())) {
      const q = lerQuantidade(l.quantidade);
      if (!l.ingredienteId) return setMsg({ erro: "Escolha o insumo em todas as linhas." });
      if (q === null) return setMsg({ erro: `Quantidade inválida para ${porId.get(l.ingredienteId)?.nome}.` });
      itens.push({ ingrediente_id: l.ingredienteId, quantidade: q });
    }
    iniciar(async () => {
      const r = await salvarPreparo({ id: inicial?.id ?? null, nome, rendimento, unidade, itens });
      setMsg(r ?? {});
      if (r?.ok) {
        setNome("");
        setRendimento("");
        setLinhas([novaLinha(), novaLinha()]);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="nome-receita">Nome da receita</Label>
        <Input id="nome-receita" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Molho da casa, Massa de pizza" maxLength={80} />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-zinc-800">O que vai na receita (o lote inteiro)</legend>
        {linhas.map((l, idx) => {
          const ing = porId.get(l.ingredienteId);
          const q = lerQuantidade(l.quantidade);
          return (
            <div key={l.chave} className="grid grid-cols-[1fr_6.5rem_auto] items-center gap-2">
              <select aria-label={`Insumo da receita ${idx + 1}`} value={l.ingredienteId} onChange={(e) => (e.target.value === "__novo" ? setJanelaPara(l.chave) : atualizar(l.chave, "ingredienteId", e.target.value))}
                className="h-11 min-w-0 rounded-lg border border-zinc-300 bg-cartao px-2 text-base">
                <option value="">Escolha...</option>
                <option value="__novo">+ Cadastrar insumo novo</option>
                {insumos.map((i) => <option key={i.id} value={i.id}>{i.nome}</option>)}
              </select>
              <div className="relative">
                <Input aria-label={`Quantidade do insumo da receita ${idx + 1}`} inputMode="decimal" value={l.quantidade}
                  onChange={(e) => atualizar(l.chave, "quantidade", e.target.value)} placeholder="Qtd." className="pr-9" />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-zinc-500">{ing?.unidadeBase ?? ""}</span>
              </div>
              <button type="button" aria-label={`Remover linha ${idx + 1}`} onClick={() => setLinhas((ls) => ls.filter((x) => x.chave !== l.chave))}
                className="h-11 w-9 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-red-700">×</button>
              {ing && q && <p className="col-span-3 -mt-1 text-xs text-zinc-500">{formatarMoedaPrecisa((q * ing.precoCompraCentavos) / ing.quantidadeCompra)}</p>}
            </div>
          );
        })}
        <Button type="button" variante="secundario" className="h-9" onClick={() => setLinhas((ls) => [...ls, novaLinha()])}>+ Adicionar insumo</Button>
        <button type="button" onClick={() => setJanelaPara(0)} className="block text-sm font-medium text-emerald-700 hover:underline">+ Cadastrar insumo novo</button>
        <JanelaNovoInsumo
          aberta={janelaPara !== null}
          aoFechar={() => setJanelaPara(null)}
          aoCriar={(novo) => {
            setCriados((cs) => [...cs, novo]);
            setLinhas((ls) => {
              const alvo = ls.find((l) => l.chave === janelaPara) ?? ls.find((l) => !l.ingredienteId);
              return alvo ? ls.map((l) => (l.chave === alvo.chave ? { ...l, ingredienteId: novo.id } : l)) : [...ls, novaLinha(novo.id)];
            });
          }}
        />
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="rendimento">Quanto essa receita rende</Label>
        <div className="grid grid-cols-[1fr_7rem] gap-2">
          <Input id="rendimento" inputMode="decimal" value={rendimento} onChange={(e) => setRendimento(e.target.value)} placeholder="Ex.: 2" />
          <select aria-label="Unidade do rendimento" value={unidade} onChange={(e) => setUnidade(e.target.value as UnidadeCompra)}
            className="h-11 rounded-lg border border-zinc-300 bg-cartao px-2 text-base">
            {UNIDADES_COMPRA.map((u) => <option key={u.valor} value={u.valor}>{u.valor}</option>)}
          </select>
        </div>
        <p className="text-xs text-zinc-500">Pese ou conte o que sai pronto. Ex.: rende 2 kg de molho, ou 10 massas (un).</p>
      </div>

      <div className="rounded-lg bg-zinc-50 p-3 text-sm">
        <div className="flex justify-between"><span className="text-zinc-600">Custo do lote</span><span className="font-semibold">{formatarMoeda(custo)}</span></div>
        <div className="flex justify-between"><span className="text-zinc-600">Custo por {porUnidade?.unidade ?? "kg/L/un"}</span>
          <span className="font-semibold text-emerald-700" data-testid="custo-unidade">{porUnidade ? formatarMoedaPrecisa(porUnidade.centavos) : "informe o rendimento"}</span></div>
      </div>

      {msg.erro && <p role="alert" className="text-sm text-red-700">{msg.erro}</p>}
      {msg.ok && <p role="status" className="text-sm text-emerald-700">{msg.ok} Ela já aparece como insumo nos produtos.</p>}
      <Button type="button" onClick={salvar} disabled={salvando} className="w-full">{salvando ? "Salvando..." : inicial ? "Salvar alterações" : "Salvar receita base"}</Button>
    </div>
  );
}
