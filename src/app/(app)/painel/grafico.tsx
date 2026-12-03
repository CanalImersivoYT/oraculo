"use client";

import { useState } from "react";
import { formatarMoeda } from "@/lib/formato";

type Ponto = { chave: string; rotulo: string; faturamento: number; lucro_bruto: number; pedidos: number };

const ALTURA = 200;
const MARGEM = { topo: 8, base: 26, esq: 8, dir: 8 };

/** Barras de faturamento por dia (ou mês). Passe o mouse ou toque para ver os valores. */
export function GraficoFaturamento({ pontos }: { pontos: Ponto[] }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const max = Math.max(...pontos.map((p) => p.faturamento), 1);
  const largura = 640;
  const area = largura - MARGEM.esq - MARGEM.dir;
  const passo = area / pontos.length;
  const barra = Math.max(Math.min(passo - 2, 28), 2);
  const altUtil = ALTURA - MARGEM.topo - MARGEM.base;
  const cadaRotulo = pontos.length > 16 ? 5 : 1;
  const p = ativo !== null ? pontos[ativo] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${largura} ${ALTURA}`} className="h-auto w-full" role="img" aria-label="Faturamento ao longo do período" onMouseLeave={() => setAtivo(null)}>
        {[0.5, 1].map((f) => (
          <line key={f} x1={MARGEM.esq} x2={largura - MARGEM.dir} y1={MARGEM.topo + altUtil * (1 - f)} y2={MARGEM.topo + altUtil * (1 - f)} stroke="var(--color-zinc-200)" strokeDasharray="3 3" />
        ))}
        <line x1={MARGEM.esq} x2={largura - MARGEM.dir} y1={MARGEM.topo + altUtil} y2={MARGEM.topo + altUtil} stroke="var(--color-zinc-400)" />
        {pontos.map((pt, i) => {
          const h = (pt.faturamento / max) * altUtil;
          const x = MARGEM.esq + i * passo + (passo - barra) / 2;
          const y = MARGEM.topo + altUtil - h;
          const r = Math.min(4, barra / 2, h);
          return (
            <g key={pt.chave} onMouseEnter={() => setAtivo(i)} onClick={() => setAtivo(i)}>
              <rect x={MARGEM.esq + i * passo} y={MARGEM.topo} width={passo} height={altUtil} fill="transparent" />
              {h > 0 && (
                <path
                  d={`M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + barra - r} Q${x + barra},${y} ${x + barra},${y + r} V${y + h} Z`}
                  fill="var(--color-emerald-600)"
                  opacity={ativo === null || ativo === i ? 1 : 0.45}
                />
              )}
              {(i % cadaRotulo === 0 || pontos.length <= 16) && (
                <text x={MARGEM.esq + i * passo + passo / 2} y={ALTURA - 6} textAnchor="middle" fontSize="15" fill="var(--color-zinc-500)">{pt.rotulo}</text>
              )}
            </g>
          );
        })}
      </svg>
      {p && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 rounded-lg whitespace-nowrap border border-zinc-200 bg-cartao px-3 py-2 text-xs shadow-md"
          style={{ left: `clamp(0px, calc(${((ativo! + 0.5) / pontos.length) * 100}% - 85px), calc(100% - 170px))`, width: 170 }}
        >
          <p className="font-semibold text-zinc-900">{p.rotulo}</p>
          <p className="text-zinc-700">Faturamento {formatarMoeda(p.faturamento)}</p>
          <p className="text-zinc-700">Lucro bruto {formatarMoeda(p.lucro_bruto)}</p>
          <p className="text-zinc-500">{p.pedidos} pedido{p.pedidos === 1 ? "" : "s"}</p>
        </div>
      )}
      <table className="sr-only">
        <caption>Faturamento e lucro bruto por período</caption>
        <tbody>
          {pontos.map((pt) => (
            <tr key={pt.chave}><th>{pt.rotulo}</th><td>{formatarMoeda(pt.faturamento)}</td><td>{formatarMoeda(pt.lucro_bruto)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
