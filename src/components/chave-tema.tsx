"use client";

import { useSyncExternalStore } from "react";

// O tema fica salvo no aparelho. Sem escolha salva, segue o sistema (claro ou escuro).
const CHAVE = "oraculo-tema";

function assinar(aviso: () => void) {
  const obs = new MutationObserver(aviso);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const escuroAgora = () => document.documentElement.classList.contains("dark");

export function ChaveTema({ className = "" }: { className?: string }) {
  const escuro = useSyncExternalStore(assinar, escuroAgora, () => false);

  function alternar() {
    const novo = !escuro;
    document.documentElement.classList.toggle("dark", novo);
    try {
      localStorage.setItem(CHAVE, novo ? "escuro" : "claro");
    } catch {}
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={escuro}
      aria-label="Modo noturno"
      title={escuro ? "Desligar modo noturno" : "Ligar modo noturno"}
      onClick={alternar}
      className={`group inline-flex items-center gap-2 rounded-full p-1 focus-visible:outline-2 focus-visible:outline-emerald-600 ${className}`}
    >
      <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${escuro ? "bg-emerald-600" : "bg-zinc-300"}`}>
        <span
          className={`absolute left-0.5 grid h-5 w-5 place-items-center rounded-full bg-cartao text-[11px] shadow transition-transform ${escuro ? "translate-x-5" : ""}`}
          aria-hidden
        >
          {escuro ? "☾" : "☀"}
        </span>
      </span>
    </button>
  );
}

/** Roda antes da página aparecer, para não piscar branco quando o modo noturno está ligado. */
export const SCRIPT_TEMA = `try{var t=localStorage.getItem("${CHAVE}");if(t==="escuro"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
