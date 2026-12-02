"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { carregarExemplo } from "../configuracoes/actions";

export function BotaoExemplo() {
  const [erro, setErro] = useState<string>();
  const [carregando, iniciar] = useTransition();
  return (
    <div className="mt-3 space-y-2 border-t border-emerald-200 pt-3">
      <p className="text-sm">Quer ver como fica antes? Carregue uma hamburgueria de exemplo com 30 dias de vendas. Depois você apaga em Ajustes.</p>
      <Button
        type="button"
        variante="secundario"
        disabled={carregando}
        onClick={() => iniciar(async () => setErro((await carregarExemplo()).erro))}
      >
        {carregando ? "Carregando exemplo..." : "Ver com dados de exemplo"}
      </Button>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
    </div>
  );
}
