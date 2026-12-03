"use client";

import { useState, useTransition } from "react";
import { removerDaLista } from "@/app/(app)/insumos/actions";

/** X ao lado do item: um toque pergunta, o segundo remove. */
export function BotaoRemover({ id, nome }: { id: string; nome: string }) {
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState<string>();
  const [removendo, iniciar] = useTransition();

  if (erro) {
    return (
      <button type="button" onClick={() => setErro(undefined)} className="max-w-40 shrink-0 rounded-md bg-red-50 px-2 py-1 text-left text-xs text-red-700" role="alert">
        {erro}
      </button>
    );
  }
  if (confirmando) {
    return (
      <span className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          disabled={removendo}
          onClick={() => iniciar(async () => { const r = await removerDaLista(id); if (r.erro) { setErro(r.erro); setConfirmando(false); } })}
          className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
        >
          {removendo ? "..." : "Remover"}
        </button>
        <button type="button" onClick={() => setConfirmando(false)} className="rounded-md px-2 py-1.5 text-xs text-zinc-600 hover:bg-zinc-100">Não</button>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setConfirmando(true)}
      aria-label={`Remover ${nome}`}
      className="h-9 w-9 shrink-0 rounded-lg text-xl text-zinc-400 hover:bg-red-50 hover:text-red-600"
    >
      ×
    </button>
  );
}
