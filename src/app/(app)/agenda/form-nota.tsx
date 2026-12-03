"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { adicionarNota } from "./actions";

export function FormNota({ data, tipo, placeholder }: { data: string; tipo: "registro" | "plano"; placeholder: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [erro, setErro] = useState<string>();
  const [salvando, iniciar] = useTransition();
  const id = `texto-${tipo}`;

  return (
    <form
      ref={ref}
      action={(fd) =>
        iniciar(async () => {
          const r = await adicionarNota(fd);
          setErro(r.erro);
          if (!r.erro) ref.current?.reset();
        })
      }
      className="space-y-2"
    >
      <input type="hidden" name="data" value={data} />
      <input type="hidden" name="tipo" value={tipo} />
      <label htmlFor={id} className="sr-only">{tipo === "registro" ? "O que foi feito" : "Novo plano"}</label>
      <div className="flex gap-2">
        <textarea
          id={id}
          name="texto"
          rows={2}
          maxLength={500}
          required
          placeholder={placeholder}
          className="min-h-11 w-full resize-y rounded-lg border border-zinc-300 bg-cartao px-3 py-2 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-2 focus:outline-emerald-600/30"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) ref.current?.requestSubmit();
          }}
        />
        <Button disabled={salvando} className="shrink-0 self-start">{salvando ? "..." : "Adicionar"}</Button>
      </div>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
    </form>
  );
}
