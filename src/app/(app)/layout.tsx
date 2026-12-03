import Link from "next/link";
import { Suspense } from "react";
import { sair } from "../(auth)/actions";
import { Carregando } from "@/components/carregando";
import { AvisoAssinatura, Bloqueio } from "@/components/assinatura";
import { ChaveTema } from "@/components/chave-tema";
import { ICONES } from "@/components/icones";
import { Menu } from "@/components/menu";
import { Button } from "@/components/ui/button";
import { obterNegocio } from "@/lib/negocio";

async function NomeNegocio({ className }: { className?: string }) {
  const { negocio } = await obterNegocio();
  return <span className={className}>{negocio.nome}</span>;
}

const Logo = () => (
  <Link href="/painel" className="text-lg font-bold">
    Oráculo<span className="text-emerald-600">.</span>
  </Link>
);

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-50 pb-20 lg:pb-0 lg:pl-60">
      {/* Computador: menu fixo na lateral esquerda */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r border-zinc-200 bg-cartao lg:flex">
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <ChaveTema />
        </div>
        <Suspense>
          <NomeNegocio className="mx-5 mb-3 truncate rounded-lg bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-700" />
        </Suspense>
        <nav aria-label="Principal" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
          <Suspense>
            <Menu variante="lateral" />
          </Suspense>
        </nav>
        <div className="space-y-1 border-t border-zinc-200 p-3">
          <Link href="/configuracoes" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-100">
            <span className="text-zinc-500">{ICONES["/configuracoes"]}</span>Ajustes
          </Link>
          <Link href="/ajuda" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-100">
            <span className="text-zinc-500">{ICONES["/ajuda"]}</span>Ajuda
          </Link>
          <form action={sair}>
            <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-700 hover:bg-zinc-100">
              <span className="text-zinc-500">{ICONES.sair}</span>Sair
            </button>
          </form>
        </div>
      </aside>

      {/* Celular: barra no topo e menu embaixo */}
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-cartao lg:hidden">
        <div className="flex h-14 items-center justify-between gap-4 px-4">
          <Logo />
          <div className="flex items-center gap-1">
            <ChaveTema />
            <Link href="/configuracoes" className="rounded-md px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">Ajustes</Link>
            <form action={sair}>
              <Button variante="fantasma" className="h-9">Sair</Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <Suspense>
          <AvisoAssinatura />
        </Suspense>
        <Suspense fallback={<Carregando />}>
          <Bloqueio>{children}</Bloqueio>
        </Suspense>
      </main>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-6 border-t border-zinc-200 bg-cartao pb-[env(safe-area-inset-bottom)] lg:hidden">
        <Suspense>
          <Menu variante="base" />
        </Suspense>
      </nav>
    </div>
  );
}
