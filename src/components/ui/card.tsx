import { cn } from "@/lib/utils";

type Props = React.HTMLAttributes<HTMLDivElement> & { semEspaco?: boolean };

export function Card({ className, semEspaco, ...props }: Props) {
  return <div className={cn("rounded-xl border border-zinc-200 bg-cartao shadow-sm", !semEspaco && "p-5", className)} {...props} />;
}
