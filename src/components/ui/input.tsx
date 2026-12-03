import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-zinc-300 bg-cartao px-3 text-base text-zinc-900",
        "placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-2 focus:outline-emerald-600/30",
        className,
      )}
      {...props}
    />
  );
}
