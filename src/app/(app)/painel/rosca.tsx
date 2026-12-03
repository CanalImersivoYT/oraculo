"use client";

import { useState } from "react";
import { formatarMoeda } from "@/lib/formato";
import { cn } from "@/lib/utils";

export type Fatia = { rotulo: string; valor: number; cor: string; dica?: string; detalhe?: string };

const RAIO = 80;
const ESPESSURA = 26;
const CIRCUNF = 2 * Math.PI * RAIO;

const pct = (v: number, base: number) => (base > 0 ? (v / base) * 100 : 0);
const formatarPct = (p: number) => `${p.toLocaleString("pt-BR", { maximumFractionDigits: p < 10 ? 1 : 0 })}%`;

/**
 * Gráfico redondo. Passe o mouse (ou toque) numa fatia ou na legenda para ver a porcentagem e o valor.
 * `base` é sobre o que a % é calculada (ex.: faturamento). Sem base, usa a soma das fatias.
 */
export function GraficoRosca({
  fatias,
  base,
  centro,
  rotuloCentro,
  titulo,
}: {
  fatias: Fatia[];
  base?: number;
  centro: string;
  rotuloCentro: string;
  titulo: string;
}) {
  const [ativa, setAtiva] = useState<number | null>(null);
  const visiveis = fatias.filter((f) => f.valor > 0);
  const soma = visiveis.reduce((s, f) => s + f.valor, 0);
  const referencia = base ?? soma;
  const f = ativa !== null ? visiveis[ativa] : null;

  const tamanhos = visiveis.map((fatia) => (soma > 0 ? (fatia.valor / soma) * CIRCUNF : 0));
  const arcos = visiveis.map((fatia, i) => ({
    ...fatia,
    tam: tamanhos[i],
    inicio: tamanhos.slice(0, i).reduce((a, b) => a + b, 0),
  }));

  return (
    <div className="@container">
    <div className="flex flex-col items-center gap-4 @md:flex-row @md:items-center">
      <div className="relative w-44 shrink-0" onMouseLeave={() => setAtiva(null)}>
        <svg viewBox="0 0 200 200" className="h-auto w-full -rotate-90" role="img" aria-label={titulo}>
          <circle cx="100" cy="100" r={RAIO} fill="none" stroke="var(--color-zinc-100)" strokeWidth={ESPESSURA} />
          {arcos.map((a, i) => (
            <circle
              key={a.rotulo}
              cx="100"
              cy="100"
              r={RAIO}
              fill="none"
              stroke={a.cor}
              strokeWidth={ativa === i ? ESPESSURA + 8 : ESPESSURA}
              // pequeno espaço entre as fatias
              strokeDasharray={`${Math.max(a.tam - (arcos.length > 1 ? 1.5 : 0), 0.01)} ${CIRCUNF}`}
              strokeDashoffset={-a.inicio}
              opacity={ativa === null || ativa === i ? 1 : 0.35}
              className="cursor-pointer transition-all duration-200"
              onMouseEnter={() => setAtiva(i)}
              onClick={() => setAtiva(ativa === i ? null : i)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center" aria-live="polite">
          {f ? (
            <>
              <span className="text-xs leading-tight text-zinc-600">{f.rotulo}</span>
              <span className="text-2xl font-bold" style={{ color: f.cor }}>{formatarPct(pct(f.valor, referencia))}</span>
              <span className="text-xs font-medium text-zinc-800">{formatarMoeda(f.valor)}</span>
            </>
          ) : (
            <>
              <span className="text-xs text-zinc-500">{rotuloCentro}</span>
              <span className="text-lg leading-tight font-bold">{centro}</span>
            </>
          )}
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-0.5 text-sm">
        {visiveis.map((v, i) => (
          <li key={v.rotulo}>
            <button
              type="button"
              onMouseEnter={() => setAtiva(i)}
              onMouseLeave={() => setAtiva(null)}
              onFocus={() => setAtiva(i)}
              onBlur={() => setAtiva(null)}
              onClick={() => setAtiva(ativa === i ? null : i)}
              title={v.dica}
              className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1 text-left", ativa === i && "bg-zinc-100")}
            >
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: v.cor }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{v.rotulo}</span>
                {v.detalhe && <span className="block truncate text-xs text-zinc-500">{v.detalhe}</span>}
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-semibold tabular-nums">{formatarPct(pct(v.valor, referencia))}</span>
                <span className="block text-xs text-zinc-500 tabular-nums">{formatarMoeda(v.valor)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}
