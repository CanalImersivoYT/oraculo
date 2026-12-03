"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SEMPRE_ABERTAS = ["/planos", "/configuracoes", "/ajuda", "/exportar"];

export function BloqueioCliente({ bloqueado, children }: { bloqueado: boolean; children: React.ReactNode }) {
  const caminho = usePathname();
  if (!bloqueado || SEMPRE_ABERTAS.some((p) => caminho.startsWith(p))) return children;
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-cartao p-6 text-center shadow-sm">
      <h1 className="text-xl font-bold">Seu período de uso terminou</h1>
      <p className="mt-2 text-sm text-zinc-600">Seus dados estão guardados. Assine para continuar lançando pedidos e vendo seus números.</p>
      <Link href="/planos" className="mt-5 block rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-marca-escura">Ver planos</Link>
      <Link href="/configuracoes" className="mt-3 block text-sm text-zinc-600 underline">Baixar meus dados</Link>
    </div>
  );
}
