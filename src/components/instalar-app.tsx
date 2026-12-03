"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Botão "Instalar no celular": usa o pedido nativo do Android/Chrome; no iPhone mostra o passo a passo. */
export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [instalado, setInstalado] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
    };
    window.addEventListener("beforeinstallprompt", guardar);
    const fim = () => setInstalado(true);
    window.addEventListener("appinstalled", fim);
    // Detecção feita só no navegador, depois de montar (evita diferença com o servidor).
    queueMicrotask(() => {
      setInstalado(window.matchMedia("(display-mode: standalone)").matches);
      setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    });
    return () => {
      window.removeEventListener("beforeinstallprompt", guardar);
      window.removeEventListener("appinstalled", fim);
    };
  }, []);

  if (instalado) return <p className="text-sm text-emerald-700">O Oráculo já está instalado neste aparelho.</p>;
  return (
    <div className="space-y-2 text-sm">
      <p className="text-zinc-700">Coloque o Oráculo na tela inicial e abra com um toque, como um aplicativo. Não precisa baixar nada da loja.</p>
      {evento ? (
        <Button type="button" onClick={async () => { await evento.prompt(); setEvento(null); }}>Instalar o Oráculo</Button>
      ) : ios ? (
        <p className="rounded-lg bg-zinc-100 p-3">No iPhone: toque em <strong>Compartilhar</strong> (o quadrado com a seta) e depois em <strong>Adicionar à Tela de Início</strong>.</p>
      ) : (
        <p className="rounded-lg bg-zinc-100 p-3">No Android: abra o menu <strong>⋮</strong> do navegador e toque em <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
      )}
    </div>
  );
}
