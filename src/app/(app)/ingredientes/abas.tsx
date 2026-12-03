import Link from "next/link";
import { cn } from "@/lib/utils";

export function AbasIngredientes({ atual }: { atual: "lista" | "compras" }) {
  const aba = (href: string, rotulo: string, ativa: boolean) => (
    <Link
      href={href}
      aria-current={ativa ? "page" : undefined}
      className={cn("rounded-md px-4 py-1.5 text-center text-sm", ativa ? "bg-cartao font-medium shadow-sm" : "text-zinc-600")}
    >
      {rotulo}
    </Link>
  );
  return (
    <nav aria-label="Ingredientes" className="inline-grid grid-cols-2 rounded-lg bg-zinc-100 p-1">
      {aba("/ingredientes", "Ingredientes", atual === "lista")}
      {aba("/ingredientes/compras", "Compras", atual === "compras")}
    </nav>
  );
}
