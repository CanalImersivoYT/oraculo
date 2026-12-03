// Quanto de despesa cai num período. Datas como "AAAA-MM-DD"; fim do período é exclusivo.

export type Despesa = { tipo: "fixa" | "variavel"; valorCentavos: number; data: string; fim: string | null; categoria?: string };

export const CATEGORIAS = ["Aluguel", "Energia", "Água", "Gás", "Internet", "Funcionários", "Embalagens", "Marketing", "Impostos", "Manutenção", "Outros"];

const mes = (dia: string) => dia.slice(0, 7);

export function diasNoMes(dia: string) {
  const [a, m] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m, 0)).getUTCDate();
}

/** A despesa fixa vale no mês desse dia? (do mês de início até o mês de fim, inclusive) */
export function fixaAtivaNoMes(d: Despesa, dia: string) {
  return mes(dia) >= mes(d.data) && (d.fim === null || mes(dia) <= mes(d.fim));
}

function proximoDia(dia: string) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Total de despesas no período, em centavos.
 * Fixas são divididas pelos dias do mês: num dia entra 1/30 do aluguel, no mês inteiro entra o valor cheio.
 */
export function despesasNoPeriodo(despesas: Despesa[], inicio: string, fimExclusivo: string) {
  let variaveis = 0;
  let fixas = 0;
  const categorias = new Map<string, number>();
  const somar = (c: string | undefined, v: number) => categorias.set(c ?? "Outros", (categorias.get(c ?? "Outros") ?? 0) + v);
  for (const d of despesas) {
    if (d.tipo === "variavel") {
      if (d.data >= inicio && d.data < fimExclusivo) {
        variaveis += d.valorCentavos;
        somar(d.categoria, d.valorCentavos);
      }
      continue;
    }
    let parte = 0;
    for (let dia = inicio; dia < fimExclusivo; dia = proximoDia(dia)) {
      if (fixaAtivaNoMes(d, dia)) parte += d.valorCentavos / diasNoMes(dia);
    }
    fixas += parte;
    if (parte > 0) somar(d.categoria, parte);
  }
  const porCategoria = [...categorias]
    .map(([categoria, valor]) => ({ categoria, valor: Math.round(valor) }))
    .filter((c) => c.valor > 0)
    .sort((a, b) => b.valor - a.valor);
  return { variaveis, fixas: Math.round(fixas), total: variaveis + Math.round(fixas), porCategoria };
}
