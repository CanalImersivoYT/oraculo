import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { custoComFallback } from "@/lib/calculos";
import { diaValido, formatarDiaLongo, formatarHora, hojeNoFuso, intervaloDoDia, somarDias } from "@/lib/datas";
import { formatarMoeda } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { cn } from "@/lib/utils";
import { BotaoRemover } from "@/components/botao-remover";
import { desfazerPedido } from "./actions";
import { NovoPedido, type CanalVenda, type ProdutoVenda } from "./novo-pedido";

export const metadata = { title: "Pedidos | Oráculo" };

async function FormNovoPedido() {
  const { supabase, negocio } = await obterNegocio();
  const desde = intervaloDoDia(somarDias(hojeNoFuso(negocio.fuso), -30), negocio.fuso).inicio;
  const [prod, can, vendas, ultimo] = await Promise.all([
    supabase
      .from("produtos")
      .select("id, nome, preco_venda_centavos, custo_manual_centavos, ficha_itens(quantidade, ingredientes(preco_compra_centavos, quantidade_compra))")
      .eq("negocio_id", negocio.id)
      .eq("ativo", true)
      .gt("preco_venda_centavos", 0)
      .order("nome"),
    supabase.from("canais").select("id, nome, taxa_percentual, taxa_fixa_centavos").eq("negocio_id", negocio.id).eq("ativo", true).order("criado_em"),
    // Quantos de cada produto saíram nos últimos 30 dias: os mais vendidos vão para o topo.
    supabase.from("pedido_itens").select("produto_id, quantidade, pedidos!inner(data_hora)").eq("negocio_id", negocio.id).gte("pedidos.data_hora", desde),
    supabase
      .from("pedidos")
      .select("canal_id, pedido_itens(produto_id, quantidade, preco_unitario_centavos)")
      .eq("negocio_id", negocio.id)
      .order("data_hora", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const vendidos = new Map<string, number>();
  for (const v of vendas.data ?? []) if (v.produto_id) vendidos.set(v.produto_id, (vendidos.get(v.produto_id) ?? 0) + v.quantidade);
  const produtos: ProdutoVenda[] = (prod.data ?? []).map((p) => ({
    id: p.id,
    nome: p.nome,
    precoCentavos: p.preco_venda_centavos,
    vendidos30: vendidos.get(p.id) ?? 0,
    custoCentavos: Math.round(
      custoComFallback(
        p.ficha_itens.map((i) => ({
          quantidade: Number(i.quantidade),
          precoCompraCentavos: i.ingredientes?.preco_compra_centavos ?? 0,
          quantidadeCompra: Number(i.ingredientes?.quantidade_compra ?? 1),
        })),
        p.custo_manual_centavos,
      ),
    ),
  }));
  const canais: CanalVenda[] = (can.data ?? []).map((c) => ({
    id: c.id,
    nome: c.nome,
    taxaPercentual: Number(c.taxa_percentual),
    taxaFixaCentavos: c.taxa_fixa_centavos,
  }));
  const repetir = ultimo.data?.canal_id
    ? { canalId: ultimo.data.canal_id, itens: ultimo.data.pedido_itens.flatMap((i) => (i.produto_id ? [{ produtoId: i.produto_id, quantidade: i.quantidade, precoCentavos: i.preco_unitario_centavos }] : [])) }
    : null;
  return <NovoPedido produtos={produtos} canais={canais} ultimoPedido={repetir} />;
}

async function PedidosDoDia({ searchParams }: { searchParams: PageProps<"/pedidos">["searchParams"] }) {
  const { supabase, negocio } = await obterNegocio();
  const { dia: diaParam } = await searchParams;
  const hoje = hojeNoFuso(negocio.fuso);
  const dia = diaValido(diaParam) ? diaParam : hoje;
  const { inicio, fim } = intervaloDoDia(dia, negocio.fuso);

  const { data: pedidos } = await supabase
    .from("pedidos")
    .select("id, data_hora, total_centavos, taxa_canal_centavos, custo_centavos, desconto_centavos, entrega_centavos, observacao, canais(nome), pedido_itens(nome_produto, quantidade)")
    .eq("negocio_id", negocio.id)
    .gte("data_hora", inicio)
    .lt("data_hora", fim)
    .order("data_hora", { ascending: false });

  const lista = pedidos ?? [];
  const faturamento = lista.reduce((s, p) => s + p.total_centavos, 0);
  const lucro = lista.reduce((s, p) => s + p.total_centavos - p.taxa_canal_centavos - p.custo_centavos - p.entrega_centavos, 0);
  // Fechamento do dia: o mais vendido e um texto pronto para mandar no WhatsApp.
  const porProduto = new Map<string, number>();
  for (const p of lista) for (const i of p.pedido_itens) porProduto.set(i.nome_produto, (porProduto.get(i.nome_produto) ?? 0) + i.quantidade);
  const [campeao] = [...porProduto].sort((a, b) => b[1] - a[1]);
  const rotuloDia = dia === hoje ? "hoje" : formatarDiaLongo(dia);
  const textoFechamento = [
    `Fechamento de ${rotuloDia} · ${negocio.nome}`,
    `${lista.length} pedidos · vendas ${formatarMoeda(faturamento)}`,
    `Lucro bruto ${formatarMoeda(lucro)}`,
    campeao ? `Mais vendido: ${campeao[0]} (${campeao[1]})` : "",
  ].filter(Boolean).join("\n");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Link href={`/pedidos?dia=${somarDias(dia, -1)}`} className="rounded-md px-3 py-2 text-sm hover:bg-zinc-100" aria-label="Dia anterior">←</Link>
        <p className="text-center font-medium">{dia === hoje ? "Hoje" : formatarDiaLongo(dia).replace(/^./, (c) => c.toUpperCase())}</p>
        {dia < hoje ? (
          <Link href={`/pedidos?dia=${somarDias(dia, 1)}`} className="rounded-md px-3 py-2 text-sm hover:bg-zinc-100" aria-label="Próximo dia">→</Link>
        ) : (
          <span className="w-10" />
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Card semEspaco className="p-3">
          <p className="text-xs text-zinc-500">Pedidos</p>
          <p className="text-base font-bold sm:text-lg">{lista.length}</p>
        </Card>
        <Card semEspaco className="p-3">
          <p className="text-xs text-zinc-500">Faturamento</p>
          <p className="text-base font-bold sm:text-lg">{formatarMoeda(faturamento)}</p>
        </Card>
        <Card semEspaco className="p-3">
          <p className="text-xs text-zinc-500">Lucro bruto</p>
          <p className={cn("text-base font-bold sm:text-lg", lucro < 0 ? "text-red-700" : "text-emerald-700")}>{formatarMoeda(lucro)}</p>
        </Card>
      </div>

      {lista.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
          <p>
            {campeao ? <>Mais vendido: <strong>{campeao[0]}</strong> ({campeao[1]})</> : "Fechamento do dia"}
          </p>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(textoFechamento)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-marca-escura"
          >
            Enviar fechamento no WhatsApp
          </a>
        </div>
      )}

      {lista.length === 0 ? (
        <Card className="text-center text-sm text-zinc-600">Nenhum pedido neste dia.</Card>
      ) : (
        <Card semEspaco>
          <ul className="divide-y divide-zinc-100" aria-label="Pedidos do dia">
            {lista.map((p) => {
              const l = p.total_centavos - p.taxa_canal_centavos - p.custo_centavos - p.entrega_centavos;
              return (
                <li key={p.id} className="flex items-start gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{formatarHora(p.data_hora, negocio.fuso)}</span>
                      <span className="text-zinc-500"> · {p.canais?.nome}{p.entrega_centavos > 0 ? ` · entrega ${formatarMoeda(p.entrega_centavos)}` : ""}</span>
                    </p>
                    <p className="truncate text-xs text-zinc-600">
                      {p.pedido_itens.map((i) => `${i.quantidade}x ${i.nome_produto}`).join(", ")}
                    </p>
                    {p.observacao && <p className="truncate text-xs text-zinc-500 italic">{p.observacao}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold">{formatarMoeda(p.total_centavos)}</p>
                    <p className={cn("text-xs", l < 0 ? "text-red-700" : "text-emerald-700")}>lucro {formatarMoeda(l)}</p>
                  </div>
<BotaoRemover id={p.id} nome="pedido" acao={desfazerPedido} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <p className="text-xs text-zinc-500">Lucro bruto = faturamento − taxas dos canais − custo dos produtos. As despesas entram no painel.</p>
    </div>
  );
}

export default function PaginaPedidos({ searchParams }: PageProps<"/pedidos">) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      <Instrucao id="pedidos" passos={[
          "Escolha o canal da venda (iFood, Balcão, WhatsApp...). A taxa do canal é descontada sozinha.",
          "Toque nos produtos para adicionar. Use + e − para a quantidade. Dá para mudar o preço do item se cobrou diferente.",
          "Se pagou motoboy, coloque em Custo de entrega. Desconto e observação são opcionais.",
          "Toque em Registrar pedido. Esqueceu de lançar? Marque Foi em outro dia ou horário.",
        ]} />
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
      <div className="space-y-2">
        <Suspense fallback={<Carregando />}>
          <FormNovoPedido />
        </Suspense>
      </div>
      <Suspense fallback={<Carregando />}>
        <PedidosDoDia searchParams={searchParams} />
      </Suspense>
    </div>
    </div>
  );
}
