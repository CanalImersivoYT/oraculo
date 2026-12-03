import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "primario" | "secundario" | "fantasma" };

const estilos = {
  primario: "bg-emerald-600 text-white hover:bg-marca-escura",
  secundario: "border border-zinc-300 bg-cartao text-zinc-900 hover:bg-zinc-50",
  fantasma: "text-zinc-700 hover:bg-zinc-100",
};

export function Button({ className, variante = "primario", ...props }: Props) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-60",
        estilos[variante],
        className,
      )}
      {...props}
    />
  );
}
