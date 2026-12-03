"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const MENU: { href: string; rotulo: string; curto?: string }[] = [
  { href: "/painel", rotulo: "Painel" },
  { href: "/pedidos", rotulo: "Pedidos" },
  { href: "/produtos", rotulo: "Produtos" },
  { href: "/insumos", rotulo: "Meus insumos", curto: "Insumos" },
  { href: "/despesas", rotulo: "Despesas" },
  { href: "/planejamentos", rotulo: "Planejamentos", curto: "Planos" },
];

export function Menu({ variante }: { variante: "topo" | "base" }) {
  const caminho = usePathname();
  return MENU.map((m) => {
    const ativo = caminho === m.href || caminho.startsWith(`${m.href}/`);
    return (
      <Link
        key={m.href}
        href={m.href}
        aria-current={ativo ? "page" : undefined}
        className={cn(
          variante === "topo"
            ? cn("rounded-md px-3 py-1.5 text-sm hover:bg-zinc-100", ativo ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-700")
            : cn("py-3 text-center text-[11px] font-medium", ativo ? "text-emerald-700" : "text-zinc-600"),
        )}
      >
        {variante === "base" && <span className={cn("mx-auto mb-1 block h-1 w-6 rounded-full", ativo ? "bg-emerald-600" : "bg-transparent")} />}
        {variante === "base" ? (m.curto ?? m.rotulo) : m.curto ? (
          <>
            <span className="lg:hidden">{m.curto}</span>
            <span className="hidden lg:inline">{m.rotulo}</span>
          </>
        ) : m.rotulo}
      </Link>
    );
  });
}
