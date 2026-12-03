"use client";

import { useEffect, useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { enviarAvaliacao } from "./avaliacao-actions";

const CHAVE = "oraculo-nota-depois";
const ESPERA = 7 * 24 * 60 * 60 * 1000;

export function PesquisaNota({ linkIndicacao }: { linkIndicacao: string }) {
  const [visivel, setVisivel] = useState(false);
  const [nota, setNota] = useState<number | null>(null);
  const [comentario, setComentario] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, iniciar] = useTransition();

  useEffect(() => {
    let adiado = 0;
    try { adiado = Number(localStorage.getItem(CHAVE) ?? 0); } catch {}
    if (Date.now() - adiado > ESPERA) queueMicrotask(() => setVisivel(true));
  }, []);

  if (!visivel) return null;

  const depois = () => {
    try { localStorage.setItem(CHAVE, String(Date.now())); } catch {}
    setVisivel(false);
  };

  if (enviado) {
    return (
      <Card className="space-y-2 border-emerald-200 bg-emerald-50">
        <p className="font-semibold">Obrigado pela nota!</p>
        {nota !== null && nota >= 9 ? (
          <>
            <p className="text-sm text-zinc-700">Conhece alguém com lanchonete, pizzaria ou hamburgueria que ia gostar? Mande o Oráculo para essa pessoa.</p>
            <div className="flex flex-wrap gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(`Estou usando o Oráculo para saber o lucro de cada lanche. Testa aí: ${linkIndicacao}`)}`} target="_blank" rel="noreferrer" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-marca-escura">Indicar no WhatsApp</a>
              <button type="button" onClick={() => setVisivel(false)} className="rounded-lg px-3 py-2 text-sm text-zinc-600">Fechar</button>
            </div>
          </>
        ) : (
          <div className="flex justify-between gap-3">
            <p className="text-sm text-zinc-700">Sua resposta vai direto para quem faz o Oráculo.</p>
            <button type="button" onClick={() => setVisivel(false)} className="text-sm text-zinc-600 underline">Fechar</button>
          </div>
        )}
      </Card>
    );
  }

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">De 0 a 10, quanto você indicaria o Oráculo para outro dono de negócio?</p>
        <button type="button" onClick={depois} className="shrink-0 text-sm text-zinc-500 underline">Agora não</button>
      </div>
      <div className="grid grid-cols-11 gap-1" role="radiogroup" aria-label="Nota">
        {Array.from({ length: 11 }, (_, n) => (
          <button key={n} type="button" role="radio" aria-checked={nota === n} onClick={() => setNota(n)}
            className={cn("rounded-md border py-2 text-sm font-medium", nota === n ? "border-emerald-600 bg-emerald-600 text-white" : "border-zinc-300 hover:bg-zinc-50")}>
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-zinc-500"><span>Não indicaria</span><span>Com certeza</span></div>
      {nota !== null && (
        <form className="space-y-2" onSubmit={(e) => {
          e.preventDefault();
          setErro("");
          iniciar(async () => {
            const r = await enviarAvaliacao({ nota, comentario });
            if (r.erro) setErro(r.erro);
            else {
              try { localStorage.setItem(CHAVE, String(Date.now() + 80 * 24 * 60 * 60 * 1000)); } catch {}
              setEnviado(true);
            }
          });
        }}>
          <label htmlFor="comentario-nota" className="text-sm text-zinc-700">{nota >= 9 ? "O que você mais gosta?" : "O que faria você dar 10?"} <span className="text-zinc-500">(opcional)</span></label>
          <textarea id="comentario-nota" value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={500} rows={2}
            className="w-full rounded-lg border border-zinc-300 bg-cartao px-3 py-2 text-sm" />
          {erro && <p className="text-sm text-red-700">{erro}</p>}
          <button disabled={enviando} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-marca-escura disabled:opacity-60">
            {enviando ? "Enviando..." : "Enviar"}
          </button>
        </form>
      )}
    </Card>
  );
}
