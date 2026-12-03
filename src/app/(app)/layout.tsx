import Link from "next/link";
import { Suspense } from "react";
import { sair } from "../(auth)/actions";
import { Carregando } from "@/components/carregando";
import { ChaveTema } from "@/components/chave-tema";
import { Menu } from "@/components/menu";
import { Button } from "@/components/ui/button";
import { obterNegocio } from "@/lib/negocio";

async function NomeNegocio() {
  const { negocio } = await obterNegocio();
  return <span className="hidden max-w-40 truncate text-sm text-zinc-600 lg:block">{negocio.nome}</span>;
}

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-50 pb-20 md:pb-0">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-cartao">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/painel" className="text-lg font-bold">
              Oráculo<span className="text-emerald-600">.</span>
            </Link>
            <nav className="hidden gap-1 md:flex" aria-label="Principal">
              <Suspense>
                <Menu variante="topo" />
              </Suspense>
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <ChaveTema />
            <Suspense>
              <NomeNegocio />
            </Suspense>
            <Link href="/configuracoes" className="rounded-md px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">Ajustes</Link>
            <form action={sair}>
              <Button variante="fantasma" className="h-9">Sair</Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Suspense fallback={<Carregando />}>{children}</Suspense>
      </main>
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-zinc-200 bg-cartao pb-[env(safe-area-inset-bottom)] md:hidden">
        <Suspense>
          <Menu variante="base" />
        </Suspense>
      </nav>
    </div>
  );
}
