import Link from "next/link";
import { cn } from "@/lib/utils";

export function AbasIngredientes({ atual }: { atual: "lista" | "compras" | "preparos" }) {
  const aba = (href: string, rotulo: string, ativa: boolean) => (
    <Link
      href={href}
      aria-current={ativa ? "page" : undefined}
      className={cn("rounded-md px-3 py-1.5 text-center text-sm", ativa ? "bg-cartao font-medium shadow-sm" : "text-zinc-600")}
    >
      {rotulo}
    </Link>
  );
  return (
    <nav aria-label="Meus insumos" className="inline-grid grid-cols-3 rounded-lg bg-zinc-100 p-1">
      {aba("/insumos", "Meus insumos", atual === "lista")}
      {aba("/insumos/compras", "Compras", atual === "compras")}
      {aba("/insumos/preparos", "Receitas base", atual === "preparos")}
    </nav>
  );
}
