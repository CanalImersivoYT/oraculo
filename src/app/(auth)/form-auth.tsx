"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EstadoForm } from "./actions";

export type Campo = {
  nome: string;
  rotulo: string;
  tipo?: string;
  autoComplete?: string;
  placeholder?: string;
  minLength?: number;
  dica?: string;
};

type Props = {
  acao: (estado: EstadoForm, form: FormData) => Promise<EstadoForm>;
  campos: Campo[];
  textoBotao: string;
};

export function FormAuth({ acao, campos, textoBotao }: Props) {
  const [estado, formAction, enviando] = useActionState(acao, {});
  const [verSenha, setVerSenha] = useState(false);
  return (
    <form action={formAction} className="space-y-4">
      {campos.map((c) => (
        <div key={c.nome} className="space-y-1.5">
          <Label htmlFor={c.nome}>{c.rotulo}</Label>
          <div className="relative">
          <Input
            id={c.nome}
            name={c.nome}
            type={c.tipo === "password" && verSenha ? "text" : (c.tipo ?? "text")}
            className={c.tipo === "password" ? "pr-20" : undefined}
            autoComplete={c.autoComplete}
            placeholder={c.placeholder}
            minLength={c.minLength}
            defaultValue={c.tipo === "password" ? undefined : estado.valores?.[c.nome]}
            aria-describedby={c.dica ? `${c.nome}-dica` : undefined}
            required
          />
          {c.tipo === "password" && (
            <button
              type="button"
              onClick={() => setVerSenha((v) => !v)}
              aria-pressed={verSenha}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
            >
              {verSenha ? "Esconder" : "Mostrar"}
            </button>
          )}
          </div>
          {c.dica && (
            <p id={`${c.nome}-dica`} className="text-xs text-zinc-500">
              {c.dica}
            </p>
          )}
        </div>
      ))}
      {estado.erro && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {estado.erro}
        </p>
      )}
      {estado.aviso && (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {estado.aviso}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={enviando}>
        {enviando ? "Aguarde..." : textoBotao}
      </Button>
    </form>
  );
}
