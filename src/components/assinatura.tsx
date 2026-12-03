import Link from "next/link";
import { BloqueioCliente } from "@/components/bloqueio";
import { obterSituacao } from "@/lib/negocio";
import { COBRANCA_ATIVA } from "@/lib/oferta";

/** Faixa no topo nos últimos 3 dias do teste. Só aparece com a cobrança ligada. */
export async function AvisoAssinatura() {
  if (!COBRANCA_ATIVA) return null;
  const s = await obterSituacao();
  if (!s.liberado || s.status !== "teste" || s.diasRestantes === null || s.diasRestantes > 3) return null;
  const quando = s.diasRestantes <= 0 ? "acaba hoje" : s.diasRestantes === 1 ? "acaba amanhã" : `acaba em ${s.diasRestantes} dias`;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <span>Seu teste grátis {quando}.</span>
      <Link href="/planos" className="font-semibold underline">Ver planos</Link>
    </div>
  );
}

/** Com o teste ou o pagamento vencido, troca as telas pelo aviso de assinatura (menos planos, ajustes e ajuda). */
export async function Bloqueio({ children }: { children: React.ReactNode }) {
  if (!COBRANCA_ATIVA) return children;
  const s = await obterSituacao();
  return <BloqueioCliente bloqueado={!s.liberado}>{children}</BloqueioCliente>;
}
