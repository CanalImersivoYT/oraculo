"use client";

import { useSyncExternalStore } from "react";

// Lembra no aparelho se a pessoa fechou a instrução daquela aba.
const chave = (id: string) => `oraculo-instrucao-${id}`;
const assinar = (aviso: () => void) => {
  window.addEventListener("storage", aviso);
  window.addEventListener("oraculo-instrucao", aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener("oraculo-instrucao", aviso);
  };
};
function lerFechada(id: string) {
  try {
    return localStorage.getItem(chave(id)) === "fechada";
  } catch {
    return false;
  }
}
function gravar(id: string, fechada: boolean) {
  try {
    if (fechada) localStorage.setItem(chave(id), "fechada");
    else localStorage.removeItem(chave(id));
  } catch {}
  window.dispatchEvent(new Event("oraculo-instrucao"));
}

/** Caixa "Como usar" no topo de cada aba. Começa aberta; pode ser fechada e reaberta. */
export function Instrucao({ id, titulo = "Como usar esta aba", passos, dica }: { id: string; titulo?: string; passos: React.ReactNode[]; dica?: React.ReactNode }) {
  const fechada = useSyncExternalStore(assinar, () => lerFechada(id), () => false);

  if (fechada) {
    return (
      <button type="button" onClick={() => gravar(id, false)} className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-600 hover:bg-zinc-100">
        <span aria-hidden>?</span> Como usar
      </button>
    );
  }
  return (
    <section aria-label={titulo} className="relative rounded-xl border border-sky-200 bg-sky-50 p-4 pr-10 text-sm text-zinc-800">
      <h2 className="mb-1.5 font-semibold text-sky-900">{titulo}</h2>
      <ol className="list-decimal space-y-1 pl-5">
        {passos.map((p, i) => <li key={i}>{p}</li>)}
      </ol>
      {dica && <p className="mt-2 text-xs text-zinc-600">{dica}</p>}
      <button type="button" onClick={() => gravar(id, true)} className="absolute top-2 right-2 h-8 w-8 rounded-md text-zinc-500 hover:bg-sky-100" aria-label="Fechar instrução">×</button>
    </section>
  );
}
