"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ICONES } from "@/components/icones";
import { cn } from "@/lib/utils";

const MENU: { href: string; rotulo: string; curto?: string }[] = [
  { href: "/painel", rotulo: "Painel" },
  { href: "/pedidos", rotulo: "Pedidos" },
  { href: "/produtos", rotulo: "Produtos" },
  { href: "/insumos", rotulo: "Meus insumos", curto: "Insumos" },
  { href: "/despesas", rotulo: "Despesas" },
  { href: "/planejamentos", rotulo: "Planejamentos", curto: "Planos" },
];

export function Menu({ variante }: { variante: "lateral" | "base" }) {
  const caminho = usePathname();
  return MENU.map((m) => {
    const ativo = caminho === m.href || caminho.startsWith(`${m.href}/`);
    return (
      <Link
        key={m.href}
        href={m.href}
        aria-current={ativo ? "page" : undefined}
        className={cn(
          variante === "lateral"
            ? cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-zinc-100", ativo ? "bg-emerald-50 font-semibold text-emerald-800" : "text-zinc-700")
            : cn("py-3 text-center text-[11px] font-medium", ativo ? "text-emerald-700" : "text-zinc-600"),
        )}
      >
        {variante === "base" && <span className={cn("mx-auto mb-1 block h-1 w-6 rounded-full", ativo ? "bg-emerald-600" : "bg-transparent")} />}
        {variante === "lateral" && <span className={ativo ? "text-emerald-700" : "text-zinc-500"}>{ICONES[m.href]}</span>}
        {variante === "base" ? (m.curto ?? m.rotulo) : m.rotulo}
      </Link>
    );
  });
}
