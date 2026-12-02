import Link from "next/link";
import { Suspense } from "react";
import { sair } from "../(auth)/actions";
import { Button } from "@/components/ui/button";
import { obterNegocio } from "@/lib/negocio";
import { Carregando } from "@/components/carregando";

const MENU = [
  { href: "/painel", rotulo: "Painel" },
  { href: "/pedidos", rotulo: "Pedidos" },
  { href: "/produtos", rotulo: "Produtos" },
  { href: "/ingredientes", rotulo: "Ingredientes" },
  { href: "/despesas", rotulo: "Despesas" },
];

async function NomeNegocio() {
  const { negocio } = await obterNegocio();
  return <span className="hidden max-w-40 truncate text-sm text-zinc-600 sm:block">{negocio.nome}</span>;
}

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-50 pb-20 md:pb-0">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/painel" className="text-lg font-bold">
              Oráculo<span className="text-emerald-600">.</span>
            </Link>
            <nav className="hidden gap-1 md:flex" aria-label="Principal">
              {MENU.map((m) => (
                <Link key={m.href} href={m.href} className="rounded-md px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">
                  {m.rotulo}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Suspense>
              <NomeNegocio />
            </Suspense>
            <form action={sair}>
              <Button variante="fantasma" className="h-9">Sair</Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Suspense fallback={<Carregando />}>{children}</Suspense>
      </main>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-zinc-200 bg-white md:hidden"
      >
        {MENU.map((m) => (
          <Link key={m.href} href={m.href} className="py-3 text-center text-xs font-medium text-zinc-700">
            {m.rotulo}
          </Link>
        ))}
      </nav>
    </div>
  );
}
