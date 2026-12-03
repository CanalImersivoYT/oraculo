import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { diaValido, hojeNoFuso, intervaloDoDia, somarDias } from "@/lib/datas";
import { despesasNoPeriodo, type Despesa } from "@/lib/despesas";
import { formatarMoeda } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { agruparDias, calcularPeriodo, type TipoPeriodo } from "@/lib/periodo";
import { cn } from "@/lib/utils";
import { BotaoExemplo } from "./botao-exemplo";
import { PesquisaNota } from "./pesquisa-nota";
import { GraficoFaturamento } from "./grafico";
import { GraficoRosca } from "./rosca";

export const metadata = { title: "Painel | Oráculo" };

type DadosPainel = {
  pedidos: number; faturamento: number; taxas: number; custo: number; descontos: number; entrega: number;
  ranking: { nome: string; quantidade: number; receita: number; lucro: number }[];
  canais: { nome: string; pedidos: number; faturamento: number; taxas: number; entrega: number }[];
  dias: { dia: string; faturamento: number; lucro_bruto: number; pedidos: number }[];
};

const TIPOS: { valor: TipoPeriodo; rotulo: string }[] = [
  { valor: "dia", rotulo: "Dia" },
  { valor: "semana", rotulo: "Semana" },
  { valor: "mes", rotulo: "Mês" },
  { valor: "ano", rotulo: "Ano" },
];
// Cores vivas: cada tipo de gasto tem sempre a mesma cor em todos os gráficos.
const COR = { custo: "#f97316", taxas: "#8b5cf6", entrega: "#0ea5e9", fixas: "#ec4899", variaveis: "#eab308", lucro: "#10b981" };
const PALETA = ["#6366f1", "#f43f5e", "#14b8a6", "#f59e0b", "#a855f7", "#06b6d4", "#84cc16", "#ef4444", "#3b82f6", "#d946ef", "#22c55e"];
const maiuscula = (t: string) => t.replace(/^./, (c) => c.toUpperCase());

/** Pesquisa de nota: aparece depois de 10 pedidos, se não avaliou nos últimos 90 dias. */
async function Avaliacao() {
  const { supabase, negocio } = await obterNegocio();
  const noventaDias = intervaloDoDia(somarDias(hojeNoFuso(negocio.fuso), -90), negocio.fuso).inicio;
  const [pedidos, avaliacoes] = await Promise.all([
    supabase.from("pedidos").select("id", { count: "exact", head: true }).eq("negocio_id", negocio.id),
    supabase.from("avaliacoes").select("id", { count: "exact", head: true }).eq("negocio_id", negocio.id).gte("criado_em", noventaDias),
  ]);
  if ((pedidos.count ?? 0) < 10 || (avaliacoes.count ?? 0) > 0) return null;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://oraculo-jonas-santos.vercel.app";
  return <PesquisaNota linkIndicacao={site} />;
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/painel">["searchParams"] }) {
  const { supabase, negocio } = await obterNegocio();
  const sp = await searchParams;
  const hoje = hojeNoFuso(negocio.fuso);
  const tipo: TipoPeriodo = TIPOS.some((t) => t.valor === sp.p) ? (sp.p as TipoPeriodo) : "mes";
  const ref = diaValido(sp.ref) && sp.ref <= hoje ? sp.ref : hoje;
  const periodo = calcularPeriodo(tipo, ref);
  // Período em andamento: despesas fixas contam só até hoje (proporcional aos dias),
  // senão no dia 2 do mês o aluguel inteiro já apareceria como prejuízo.
  const amanha = somarDias(hoje, 1);
  const fimDespesas = periodo.fim < amanha ? periodo.fim : amanha;
  const emAndamento = periodo.inicio <= hoje && hoje < periodo.fim;

  const [painel, desp, temProduto] = await Promise.all([
    supabase.rpc("painel", {
      p_negocio_id: negocio.id,
      p_inicio: intervaloDoDia(periodo.inicio, negocio.fuso).inicio,
      p_fim: intervaloDoDia(periodo.fim, negocio.fuso).inicio,
    }),
    supabase
      .from("despesas")
      .select("tipo, categoria, valor_centavos, data, fim")
      .eq("negocio_id", negocio.id)
      .lt("data", periodo.fim)
      .or(`tipo.eq.fixa,data.gte.${periodo.inicio}`),
    supabase.from("produtos").select("id", { count: "exact", head: true }).eq("negocio_id", negocio.id),
  ]);

  // Conta nova: em vez de seis cartões zerados, um começo guiado.
  if (!temProduto.count) {
    const { count: insumos } = await supabase.from("ingredientes").select("id", { count: "exact", head: true }).eq("negocio_id", negocio.id);
    return (
      <Card className="mx-auto max-w-xl space-y-4 border-emerald-200 bg-emerald-50 text-center">
        <p className="text-4xl" aria-hidden>👋</p>
        <h2 className="text-xl font-semibold">Vamos descobrir quanto você lucra de verdade</h2>
        <p className="text-sm text-zinc-700">
          {insumos
            ? "Seus insumos já estão aqui. Agora monte seu primeiro produto para ver o custo e o lucro em cada canal."
            : "Em 3 minutos: escolha o que você vende, confira os preços dos insumos e veja o lucro do seu produto principal."}
        </p>
        <Link href={insumos ? "/produtos/novo" : "/boas-vindas"} className="block rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-marca-escura">
          {insumos ? "Montar meu primeiro produto" : "Começar agora (3 minutos)"}
        </Link>
        <div className="text-left"><BotaoExemplo /></div>
      </Card>
    );
  }
  const d = painel.data as unknown as DadosPainel;
  const despesas = despesasNoPeriodo(
    (desp.data ?? []).map((x): Despesa => ({ tipo: x.tipo as Despesa["tipo"], valorCentavos: x.valor_centavos, data: x.data, fim: x.fim, categoria: x.categoria })),
    periodo.inicio,
    fimDespesas,
  );
  const lucroBruto = d.faturamento - d.taxas - d.custo - d.entrega;
  const lucroLiquido = lucroBruto - despesas.total;
  const ticket = d.pedidos ? Math.round(d.faturamento / d.pedidos) : 0;
  const pontos = agruparDias(d.dias, periodo.grupos, ["faturamento", "lucro_bruto", "pedidos"]);
  const link = (p: TipoPeriodo, r: string) => `/painel?p=${p}&ref=${r}`;

  return (
    <div className="space-y-5">
      <Instrucao id="painel" passos={[
          "Escolha o período em cima: Dia, Semana, Mês ou Ano. As setas voltam para períodos anteriores.",
          "O gráfico redondo mostra para onde foi cada real vendido: insumos, taxas, entregas, despesas e o que sobrou de lucro.",
          "Passe o mouse ou toque numa fatia (ou na legenda) para ver a porcentagem e o valor.",
          "Os números vêm dos pedidos e despesas que você lança. Quanto mais em dia, mais certo o painel.",
        ]} />
      <Suspense>
        <Avaliacao />
      </Suspense>
      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Período" className="grid grid-cols-4 rounded-lg bg-zinc-100 p-1 text-sm">
          {TIPOS.map((t) => (
            <Link key={t.valor} href={link(t.valor, ref)} aria-current={t.valor === tipo ? "page" : undefined}
              className={cn("rounded-md px-4 py-1.5 text-center", t.valor === tipo ? "bg-cartao font-medium shadow-sm" : "text-zinc-600")}>
              {t.rotulo}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-2">
          <Link href={link(tipo, periodo.anterior)} className="rounded-md px-3 py-1.5 hover:bg-zinc-100" aria-label="Período anterior">←</Link>
          <p className="min-w-40 text-center text-sm font-medium">{maiuscula(periodo.rotulo)}{periodo.inicio <= hoje && hoje < periodo.fim && tipo === "dia" ? " (hoje)" : ""}</p>
          {periodo.proximo <= hoje ? (
            <Link href={link(tipo, periodo.proximo)} className="rounded-md px-3 py-1.5 hover:bg-zinc-100" aria-label="Próximo período">→</Link>
          ) : <span className="w-9" />}
        </div>
      </div>


      {/* Números principais */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="col-span-2 lg:col-span-1">
          <p className="text-sm text-zinc-600">Lucro líquido</p>
          <p className={cn("text-3xl font-bold", lucroLiquido < 0 ? "text-red-700" : "text-emerald-700")}>{formatarMoeda(lucroLiquido)}</p>
          <p className="text-xs text-zinc-500">{lucroLiquido < 0 ? "Prejuízo no período" : "O que sobrou depois de tudo"}</p>
        </Card>
        <Card><p className="text-sm text-zinc-600">Faturamento</p><p className="text-xl font-bold sm:text-2xl">{formatarMoeda(d.faturamento)}</p></Card>
        <Card><p className="text-sm text-zinc-600">Pedidos</p><p className="text-xl font-bold sm:text-2xl">{d.pedidos}</p></Card>
        <Card className="col-span-2 lg:col-span-1"><p className="text-sm text-zinc-600">Ticket médio</p><p className="text-xl font-bold sm:text-2xl">{formatarMoeda(ticket)}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        {/* Para onde vai o dinheiro */}
        <Card>
          <h2 className="font-semibold">Para onde vai o dinheiro das vendas</h2>
          <p className="mb-4 text-xs text-zinc-500">Cada parte em % do faturamento. Passe o mouse ou toque para ver os valores.</p>
          {d.faturamento > 0 || despesas.total > 0 ? (
            <>
              <GraficoRosca
                titulo="Divisão do faturamento entre custos, taxas, despesas e lucro"
                base={d.faturamento > 0 ? d.faturamento : undefined}
                rotuloCentro="Faturamento"
                centro={formatarMoeda(d.faturamento)}
                fatias={[
                  { rotulo: "Custo dos produtos", valor: d.custo, cor: COR.custo, dica: "Insumos gastos nos lanches vendidos" },
                  { rotulo: "Taxas dos canais", valor: d.taxas, cor: COR.taxas, dica: "iFood e outros canais" },
                  { rotulo: "Entregas (frete)", valor: d.entrega, cor: COR.entrega, dica: "O que você pagou aos motoboys" },
                  { rotulo: "Despesas fixas", valor: despesas.fixas, cor: COR.fixas },
                  { rotulo: "Despesas variáveis", valor: despesas.variaveis, cor: COR.variaveis },
                  { rotulo: "Lucro líquido", valor: Math.max(lucroLiquido, 0), cor: COR.lucro, dica: "O que sobrou" },
                ]}
              />
              {lucroLiquido < 0 && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  Os gastos passaram o faturamento em {formatarMoeda(-lucroLiquido)}: por isso não há fatia de lucro.
                </p>
              )}
            </>
          ) : <p className="py-10 text-center text-sm text-zinc-500">Sem vendas nem despesas neste período.</p>}
        </Card>

        {/* Conta do lucro */}
        <Card>
          <h2 className="mb-3 font-semibold">De onde vem o lucro</h2>
          <dl className="space-y-1.5 text-sm">
            {[
              ["Faturamento", d.faturamento, ""],
              ["Taxas dos canais", -d.taxas, ""],
              ["Custo dos produtos", -d.custo, ""],
              ...(d.entrega > 0 ? [["Entregas (frete)", -d.entrega, ""]] : []),
              ["Lucro bruto", lucroBruto, "font-semibold border-t border-zinc-100 pt-1.5"],
              [`Despesas fixas${tipo === "dia" || tipo === "semana" || emAndamento ? " (proporcional)" : ""}`, -despesas.fixas, ""],
              ["Despesas variáveis", -despesas.variaveis, ""],
              ["Lucro líquido", lucroLiquido, "font-bold border-t border-zinc-200 pt-1.5"],
            ].map(([r, v, c]) => (
              <div key={r as string} className={cn("flex justify-between gap-3", c as string)}>
                <dt className={c ? "" : "text-zinc-600"}>{r}</dt>
                <dd className={cn((v as number) < 0 && !c ? "text-zinc-700" : "", c && (v as number) < 0 ? "text-red-700" : "")}>
                  {(v as number) < 0 && !c ? "− " + formatarMoeda(-(v as number)) : formatarMoeda(v as number)}
                </dd>
              </div>
            ))}
          </dl>
          {emAndamento && tipo !== "dia" && despesas.fixas > 0 && (
            <p className="mt-2 text-xs text-zinc-500">Período em andamento: as despesas fixas entram proporcionais aos dias até hoje.</p>
          )}
          {d.descontos > 0 && <p className="mt-2 text-xs text-zinc-500">Você deu {formatarMoeda(d.descontos)} em descontos.</p>}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {periodo.grupos.length > 0 && (
          <Card>
            <h2 className="mb-2 font-semibold">Faturamento por {tipo === "ano" ? "mês" : "dia"}</h2>
            {d.pedidos ? <GraficoFaturamento pontos={pontos} /> : <p className="py-10 text-center text-sm text-zinc-500">Sem pedidos neste período.</p>}
          </Card>
        )}
        <Card>
          <h2 className="mb-4 font-semibold">Vendas por canal</h2>
          {d.canais.length === 0 ? <p className="py-6 text-center text-sm text-zinc-500">Sem vendas neste período.</p> : (
            <GraficoRosca
              titulo="Faturamento por canal de venda"
              rotuloCentro="Faturamento"
              centro={formatarMoeda(d.faturamento)}
              fatias={d.canais.map((c, i) => ({
                rotulo: c.nome,
                detalhe: `${c.pedidos} pedido${c.pedidos === 1 ? "" : "s"}${c.taxas > 0 ? ` · taxas ${formatarMoeda(c.taxas)}` : ""}`,
                valor: c.faturamento,
                cor: PALETA[(i + 2) % PALETA.length],
              }))}
            />
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <h2 className="mb-4 font-semibold">Despesas por categoria</h2>
          {despesas.porCategoria.length === 0 ? <p className="py-6 text-center text-sm text-zinc-500">Sem despesas neste período.</p> : (
            <GraficoRosca
              titulo="Despesas por categoria"
              rotuloCentro="Despesas"
              centro={formatarMoeda(despesas.total)}
              fatias={despesas.porCategoria.map((c, i) => ({ rotulo: c.categoria, valor: c.valor, cor: PALETA[i % PALETA.length] }))}
            />
          )}
        </Card>
        <Card semEspaco>
          <h2 className="px-5 pt-4 pb-2 font-semibold">Mais vendidos</h2>
          {d.ranking.length === 0 ? <p className="px-5 pb-4 text-sm text-zinc-500">Sem vendas neste período.</p> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-zinc-500">
                  <th className="px-5 pb-1 font-normal">Produto</th>
                  <th className="pb-1 text-right font-normal">Qtd.</th>
                  <th className="hidden pb-1 text-right font-normal sm:table-cell">Vendas</th>
                  <th className="px-5 pb-1 text-right font-normal">Lucro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {d.ranking.slice(0, 10).map((r, i) => (
                  <tr key={r.nome}>
                    <td className="max-w-0 truncate py-2 pr-2 pl-5"><span className="mr-2 text-zinc-400">{i + 1}</span>{r.nome}</td>
                    <td className="py-2 text-right">{r.quantidade}</td>
                    <td className="hidden py-2 text-right text-zinc-700 sm:table-cell">{formatarMoeda(r.receita)}</td>
                    <td className={cn("px-5 py-2 text-right font-medium", r.lucro < 0 ? "text-red-700" : "")}>{formatarMoeda(r.lucro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="px-5 pt-2 pb-4 text-xs text-zinc-500">Lucro do produto já desconta custo, taxa do canal, entrega e desconto.</p>
        </Card>
      </div>
    </div>
  );
}

export default function PaginaPainel({ searchParams }: PageProps<"/painel">) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Painel</h1>
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
