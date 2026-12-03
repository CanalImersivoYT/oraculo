import { Instrucao } from "@/components/instrucao";
import Link from "next/link";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { diaValido, formatarDiaLongo, hojeNoFuso } from "@/lib/datas";
import { obterNegocio } from "@/lib/negocio";
import { cn } from "@/lib/utils";
import { excluirNota, marcarFeito } from "./actions";
import { FormNota } from "./form-nota";

export const metadata = { title: "Planejamentos | Oráculo" };

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function somarMes(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
}
const nomeMes = (mes: string) =>
  new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mes}-15T12:00:00Z`));
/** "02.12.2026" */
const diaComPontos = (dia: string) => `${dia.slice(8, 10)}.${dia.slice(5, 7)}.${dia.slice(0, 4)}`;
const maiuscula = (t: string) => t.replace(/^./, (c) => c.toUpperCase());

type Nota = { id: string; data: string; tipo: string; texto: string; feito: boolean };

function ListaNotas({ notas, plano }: { notas: Nota[]; plano: boolean }) {
  if (notas.length === 0) return null;
  return (
    <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
      {notas.map((n) => (
        <li key={n.id} className="flex items-start gap-2 p-2.5">
          {plano && (
            <form action={marcarFeito}>
              <input type="hidden" name="id" value={n.id} />
              <input type="hidden" name="feito" value={n.feito ? "0" : "1"} />
              <button
                aria-label={n.feito ? `Desmarcar: ${n.texto}` : `Marcar como feito: ${n.texto}`}
                className={cn(
                  "mt-0.5 grid h-5 w-5 place-items-center rounded border text-xs text-white",
                  n.feito ? "border-emerald-600 bg-emerald-600" : "border-zinc-400 bg-cartao hover:border-emerald-600",
                )}
              >
                {n.feito ? "✓" : ""}
              </button>
            </form>
          )}
          <p className={cn("min-w-0 flex-1 text-sm break-words whitespace-pre-line", plano && n.feito && "text-zinc-500 line-through")}>{n.texto}</p>
          <form action={excluirNota}>
            <input type="hidden" name="id" value={n.id} />
            <button className="h-6 w-6 rounded text-zinc-400 hover:bg-red-50 hover:text-red-700" aria-label={`Excluir: ${n.texto}`}>×</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

async function Conteudo({ searchParams }: { searchParams: PageProps<"/planejamentos">["searchParams"] }) {
  const { supabase, negocio } = await obterNegocio();
  const sp = await searchParams;
  const hoje = hojeNoFuso(negocio.fuso);
  const dia = diaValido(sp.dia) ? sp.dia : hoje;
  const mes = typeof sp.mes === "string" && /^\d{4}-\d{2}$/.test(sp.mes) ? sp.mes : dia.slice(0, 7);
  const inicio = `${mes}-01`;
  const fim = `${somarMes(mes, 1)}-01`;

  const [{ data: doMes }, { data: doDia }] = await Promise.all([
    supabase.from("agenda").select("data, tipo, feito").eq("negocio_id", negocio.id).gte("data", inicio).lt("data", fim),
    supabase.from("agenda").select("id, data, tipo, texto, feito").eq("negocio_id", negocio.id).eq("data", dia).order("criado_em"),
  ]);

  // Marcadores do calendário: verde = registro, laranja = plano em aberto
  const marcas = new Map<string, { registro: boolean; plano: boolean }>();
  for (const n of doMes ?? []) {
    const m = marcas.get(n.data) ?? { registro: false, plano: false };
    if (n.tipo === "registro") m.registro = true;
    else if (!n.feito) m.plano = true;
    marcas.set(n.data, m);
  }

  const primeiroDiaSemana = new Date(`${inicio}T12:00:00Z`).getUTCDay();
  const diasNoMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).getUTCDate();
  const celulas: (string | null)[] = [
    ...Array<null>(primeiroDiaSemana).fill(null),
    ...Array.from({ length: diasNoMes }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`),
  ];
  const link = (m: string, d: string) => `/planejamentos?mes=${m}&dia=${d}`;

  const registros = (doDia ?? []).filter((n) => n.tipo === "registro");
  const planos = (doDia ?? []).filter((n) => n.tipo === "plano");
  const ehHoje = dia === hoje;
  const futuro = dia > hoje;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Link href={link(somarMes(mes, -1), `${somarMes(mes, -1)}-01`)} className="rounded-md px-3 py-1.5 hover:bg-zinc-100" aria-label="Mês anterior">←</Link>
          <h2 className="font-semibold">{maiuscula(nomeMes(mes))}</h2>
          <Link href={link(somarMes(mes, 1), `${somarMes(mes, 1)}-01`)} className="rounded-md px-3 py-1.5 hover:bg-zinc-100" aria-label="Próximo mês">→</Link>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {SEMANA.map((s) => <span key={s} className="pb-1 text-xs font-medium text-zinc-500">{s}</span>)}
          {celulas.map((c, i) => {
            if (!c) return <span key={`v${i}`} />;
            const m = marcas.get(c);
            const sel = c === dia;
            return (
              <Link
                key={c}
                href={link(mes, c)}
                aria-current={sel ? "date" : undefined}
                aria-label={`${formatarDiaLongo(c)}${m?.registro ? ", tem registro" : ""}${m?.plano ? ", tem planos" : ""}`}
                className={cn(
                  "flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition-colors",
                  sel ? "bg-emerald-600 font-semibold text-white" : "hover:bg-zinc-100",
                  !sel && c === hoje && "font-semibold text-emerald-700 ring-1 ring-emerald-600",
                )}
              >
                {Number(c.slice(8))}
                <span className="mt-0.5 flex h-1.5 gap-0.5">
                  {m?.registro && <span className={cn("h-1.5 w-1.5 rounded-full", sel ? "bg-white" : "bg-emerald-500")} />}
                  {m?.plano && <span className={cn("h-1.5 w-1.5 rounded-full", sel ? "bg-white" : "bg-orange-500")} />}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Registro</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-orange-500" /> Planos em aberto</span>
          {!ehHoje && <Link href={link(hoje.slice(0, 7), hoje)} className="ml-auto font-medium text-emerald-700 underline">Ir para hoje</Link>}
        </div>
      </Card>

      <div className="space-y-4">
        <p className="text-sm text-zinc-600">{maiuscula(formatarDiaLongo(dia))}{ehHoje ? " · hoje" : ""}</p>
        {!futuro && (
          <Card className="space-y-3">
            <h2 className="font-semibold">{ehHoje ? "Registro de hoje" : `Registro de ${diaComPontos(dia)}`}</h2>
            <ListaNotas notas={registros} plano={false} />
            <FormNota data={dia} tipo="registro" placeholder={ehHoje ? "O que você fez hoje? Ex.: fiz compras no atacado" : "O que foi feito neste dia?"} />
          </Card>
        )}
        <Card className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-semibold">Planos para {diaComPontos(dia)}</h2>
            {planos.length > 0 && <span className="text-xs text-zinc-500">{planos.filter((p) => p.feito).length} de {planos.length} feitos</span>}
          </div>
          <ListaNotas notas={planos} plano />
          <FormNota data={dia} tipo="plano" placeholder="Compromisso ou afazer. Ex.: pagar o fornecedor de pão" />
        </Card>
      </div>
    </div>
  );
}

export default function PaginaAgenda({ searchParams }: PageProps<"/planejamentos">) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Planejamentos</h1>
      <Instrucao id="planejamentos" passos={[
          "Toque num dia do calendário. Hoje vem marcado.",
          "Em Registro, anote o que foi feito no dia (ex.: fiz compras no atacado).",
          "Em Planos, anote compromissos e afazeres para aquela data. Marque a caixinha quando fizer.",
          "Bolinha verde no calendário = tem registro. Laranja = tem plano em aberto.",
        ]} />
      <Suspense fallback={<Carregando />}>
        <Conteudo searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
