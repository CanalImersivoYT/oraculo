import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { hojeNoFuso } from "@/lib/datas";
import { despesasNoPeriodo, fixaAtivaNoMes, type Despesa } from "@/lib/despesas";
import { formatarMoeda } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { encerrarDespesa } from "./actions";
import { FormDespesa } from "./form-despesa";

export const metadata = { title: "Despesas | Oráculo" };

function somarMes(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}
const nomeMes = (mes: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mes}-15T12:00:00Z`));
const diaCurto = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

async function Formulario() {
  const { negocio } = await obterNegocio();
  return <FormDespesa hoje={hojeNoFuso(negocio.fuso)} />;
}

async function ListaDoMes({ searchParams }: { searchParams: PageProps<"/despesas">["searchParams"] }) {
  const { supabase, negocio } = await obterNegocio();
  const { mes: mesParam } = await searchParams;
  const mesAtual = hojeNoFuso(negocio.fuso).slice(0, 7);
  const mes = typeof mesParam === "string" && /^\d{4}-\d{2}$/.test(mesParam) ? mesParam : mesAtual;
  const inicio = `${mes}-01`;
  const fim = `${somarMes(mes, 1)}-01`;

  // Variáveis do mês + fixas que começaram até o fim do mês
  const { data } = await supabase
    .from("despesas")
    .select("id, descricao, categoria, tipo, valor_centavos, data, fim")
    .eq("negocio_id", negocio.id)
    .lt("data", fim)
    .or(`tipo.eq.fixa,data.gte.${inicio}`)
    .order("data", { ascending: false });

  const todas = (data ?? []).map((d) => ({ ...d, tipo: d.tipo as Despesa["tipo"] }));
  const comoDespesa = (d: (typeof todas)[number]): Despesa => ({ tipo: d.tipo, valorCentavos: d.valor_centavos, data: d.data, fim: d.fim });
  const fixas = todas.filter((d) => d.tipo === "fixa" && fixaAtivaNoMes(comoDespesa(d), inicio));
  const variaveis = todas.filter((d) => d.tipo === "variavel");
  const totais = despesasNoPeriodo([...fixas, ...variaveis].map(comoDespesa), inicio, fim);

  const linha = (d: (typeof todas)[number], extra: React.ReactNode, acao?: React.ReactNode) => (
    <li key={d.id} className="flex items-center gap-2">
      <Link href={`/despesas/${d.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3 hover:bg-zinc-50">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{d.descricao}</p>
          <p className="text-xs text-zinc-500">{d.categoria} · {extra}</p>
        </div>
        <p className="shrink-0 text-sm font-semibold">{formatarMoeda(d.valor_centavos)}</p>
      </Link>
      {acao}
    </li>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Link href={`/despesas?mes=${somarMes(mes, -1)}`} className="rounded-md px-3 py-2 text-sm hover:bg-zinc-100" aria-label="Mês anterior">←</Link>
        <p className="font-medium">{nomeMes(mes).replace(/^./, (c) => c.toUpperCase())}</p>
        {mes < mesAtual ? (
          <Link href={`/despesas?mes=${somarMes(mes, 1)}`} className="rounded-md px-3 py-2 text-sm hover:bg-zinc-100" aria-label="Próximo mês">→</Link>
        ) : <span className="w-10" />}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Fixas", totais.fixas], ["Variáveis", totais.variaveis], ["Total do mês", totais.total]].map(([r, v]) => (
          <Card key={r} semEspaco className="p-3">
            <p className="text-xs text-zinc-500">{r}</p>
            <p className="text-base font-bold sm:text-lg">{formatarMoeda(v as number)}</p>
          </Card>
        ))}
      </div>

      <Card semEspaco>
        <h2 className="border-b border-zinc-100 px-4 py-2 text-sm font-semibold">Fixas do mês</h2>
        {fixas.length === 0 ? <p className="px-4 py-3 text-sm text-zinc-500">Nenhuma despesa fixa.</p> : (
          <ul className="divide-y divide-zinc-100" aria-label="Despesas fixas">
            {fixas.map((d) =>
              linha(
                d,
                d.fim ? `até ${nomeMes(d.fim.slice(0, 7))}` : "todo mês",
                !d.fim && (
                  <form action={encerrarDespesa} className="pr-2">
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="mes" value={mesAtual} />
                    <Button variante="fantasma" className="h-8 px-2 text-xs text-zinc-500" aria-label={`Parar de pagar ${d.descricao}`}>parar</Button>
                  </form>
                ),
              ),
            )}
          </ul>
        )}
      </Card>
      <Card semEspaco>
        <h2 className="border-b border-zinc-100 px-4 py-2 text-sm font-semibold">Variáveis do mês</h2>
        {variaveis.length === 0 ? <p className="px-4 py-3 text-sm text-zinc-500">Nenhuma despesa variável.</p> : (
          <ul className="divide-y divide-zinc-100" aria-label="Despesas variáveis">
            {variaveis.map((d) => linha(d, diaCurto(d.data)))}
          </ul>
        )}
      </Card>
      <p className="text-xs text-zinc-500">&quot;Parar&quot; mantém a despesa até o mês atual e tira dos próximos meses.</p>
    </div>
  );
}

export default function PaginaDespesas({ searchParams }: PageProps<"/despesas">) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Despesas</h1>
      <Instrucao id="despesas" passos={[
          "Fixa é o que se repete todo mês (aluguel, energia, salário): lance uma vez e ela conta todo mês.",
          "Variável é um gasto de um dia só (gás, conserto, propaganda).",
          "Escolha a categoria para ver no painel onde vai o seu dinheiro.",
          "Se uma fixa acabou ou mudou de valor, toque em Parar e crie a nova.",
        ]} dica="Não lance aqui a compra de insumos: use Meus insumos → Compras." />
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1.2fr] md:items-start">
      <div className="space-y-2">
        <Card>
          <Suspense fallback={<Carregando />}>
            <Formulario />
          </Suspense>
        </Card>
      </div>
      <Suspense fallback={<Carregando />}>
        <ListaDoMes searchParams={searchParams} />
      </Suspense>
    </div>
    </div>
  );
}
