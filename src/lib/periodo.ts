// Períodos do painel: dia, semana (segunda a domingo), mês e ano. Datas "AAAA-MM-DD".

import { somarDias } from "./datas";

export type TipoPeriodo = "dia" | "semana" | "mes" | "ano";
export type Grupo = { chave: string; rotulo: string; inicio: string; fim: string };
export type Periodo = { tipo: TipoPeriodo; inicio: string; fim: string; rotulo: string; anterior: string; proximo: string; grupos: Grupo[] };

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

const diaSemana = (dia: string) => (new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 = segunda
const curto = (dia: string) => `${Number(dia.slice(8, 10))}/${MESES[Number(dia.slice(5, 7)) - 1]}`;

function somarMeses(dia: string, n: number) {
  const [a, m] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 10);
}

function diasEntre(inicio: string, fim: string, rotulo: (d: string) => string): Grupo[] {
  const g: Grupo[] = [];
  for (let d = inicio; d < fim; d = somarDias(d, 1)) g.push({ chave: d, rotulo: rotulo(d), inicio: d, fim: somarDias(d, 1) });
  return g;
}

export function calcularPeriodo(tipo: TipoPeriodo, referencia: string): Periodo {
  if (tipo === "dia") {
    const fim = somarDias(referencia, 1);
    return { tipo, inicio: referencia, fim, rotulo: curto(referencia), anterior: somarDias(referencia, -1), proximo: fim, grupos: [] };
  }
  if (tipo === "semana") {
    const inicio = somarDias(referencia, -diaSemana(referencia));
    const fim = somarDias(inicio, 7);
    return {
      tipo, inicio, fim,
      rotulo: `${curto(inicio)} a ${curto(somarDias(fim, -1))}`,
      anterior: somarDias(inicio, -7), proximo: fim,
      grupos: diasEntre(inicio, fim, (d) => SEMANA[diaSemana(d)]),
    };
  }
  if (tipo === "mes") {
    const inicio = `${referencia.slice(0, 7)}-01`;
    const fim = somarMeses(inicio, 1);
    return {
      tipo, inicio, fim,
      rotulo: `${MESES_LONGOS[Number(inicio.slice(5, 7)) - 1]} de ${inicio.slice(0, 4)}`,
      anterior: somarMeses(inicio, -1), proximo: fim,
      grupos: diasEntre(inicio, fim, (d) => String(Number(d.slice(8, 10)))),
    };
  }
  const inicio = `${referencia.slice(0, 4)}-01-01`;
  const fim = `${Number(referencia.slice(0, 4)) + 1}-01-01`;
  const grupos = Array.from({ length: 12 }, (_, i) => {
    const g = somarMeses(inicio, i);
    return { chave: g.slice(0, 7), rotulo: MESES[i], inicio: g, fim: somarMeses(inicio, i + 1) };
  });
  return { tipo, inicio, fim, rotulo: inicio.slice(0, 4), anterior: `${Number(inicio.slice(0, 4)) - 1}-01-01`, proximo: fim, grupos };
}

/** Soma valores diários dentro de cada grupo do período (dias no mês/semana, meses no ano). */
export function agruparDias<T extends { dia: string }>(dias: T[], grupos: Grupo[], campos: (keyof T)[]) {
  return grupos.map((g) => {
    const soma = Object.fromEntries(campos.map((c) => [c, 0])) as Record<keyof T, number>;
    for (const d of dias) if (d.dia >= g.inicio && d.dia < g.fim) for (const c of campos) soma[c] += Number(d[c]);
    return { ...g, ...soma };
  });
}
