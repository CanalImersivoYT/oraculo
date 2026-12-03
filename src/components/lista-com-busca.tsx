"use client";

import { Fragment, useState } from "react";
import { Input } from "@/components/ui/input";

/** Lista com campo de busca (aparece só quando a lista passa de 8 itens). */
export function ListaComBusca({ itens, rotulo, className, classeBusca = "border-b border-zinc-100 p-3" }: { itens: { chave: string; texto: string; conteudo: React.ReactNode }[]; rotulo: string; className?: string; classeBusca?: string }) {
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLowerCase();
  const visiveis = termo ? itens.filter((i) => i.texto.toLowerCase().includes(termo)) : itens;
  return (
    <>
      {itens.length > 8 && (
        <div className={classeBusca}>
          <Input aria-label={`Buscar ${rotulo}`} value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar ${rotulo}...`} className="h-10" />
        </div>
      )}
      <ul className={className}>{visiveis.map((i) => <Fragment key={i.chave}>{i.conteudo}</Fragment>)}</ul>
      {visiveis.length === 0 && <p className="px-5 py-4 text-sm text-zinc-500">Nada encontrado com “{busca}”.</p>}
    </>
  );
}
