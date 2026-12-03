import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Card } from "@/components/ui/card";
import { formatarMoeda } from "@/lib/formato";
import { obterSituacao } from "@/lib/negocio";
import { COBRANCA_ATIVA, OFERTA, linkWhatsApp } from "@/lib/oferta";

export const metadata = { title: "Meu plano | Oráculo" };

const ROTULO = { teste: "Teste grátis", ativa: "Assinatura ativa", atrasada: "Pagamento pendente", cancelada: "Cancelada", sem: "Sem plano" } as const;

function dataCurta(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "long" }).format(new Date(iso));
}

async function Conteudo() {
  const s = await obterSituacao();
  const whats = linkWhatsApp("Oi! Quero assinar o Oráculo.");
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
      <Card className="space-y-2">
        <p className="text-sm text-zinc-500">Situação</p>
        <p className="text-xl font-semibold">{ROTULO[s.status]}</p>
        {s.ate && (s.status === "teste" || s.status === "cancelada") && <p className="text-sm text-zinc-600">Liberado até {dataCurta(s.ate)}{s.diasRestantes !== null && ` (${s.diasRestantes} ${s.diasRestantes === 1 ? "dia" : "dias"})`}.</p>}
        {s.ate && s.status === "ativa" && <p className="text-sm text-zinc-600">Próxima renovação em {dataCurta(s.ate)}.</p>}
        {!COBRANCA_ATIVA && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Estamos em período de lançamento: tudo liberado, sem cobrança. Avisaremos antes de começar a cobrar.</p>}
      </Card>
      <Card className="space-y-4 border-2 border-emerald-500">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Plano Fundador</p>
          <p className="text-3xl font-bold">{formatarMoeda(OFERTA.precoFundadorCentavos)}<span className="text-base font-medium text-zinc-500">/mês</span></p>
          <p className="text-sm text-zinc-500">Depois dos {OFERTA.vagasFundador} primeiros, {formatarMoeda(OFERTA.precoMensalCentavos)}/mês. Quem entra como fundador mantém o preço.</p>
        </div>
        <ul className="space-y-1 text-sm">
          {["Tudo sem limite", "Alertas de custo e fechamento do dia", "Planilhas para o contador", "Suporte pelo WhatsApp", "Cancele quando quiser"].map((t) => (
            <li key={t}><span className="text-emerald-600">✓</span> {t}</li>
          ))}
        </ul>
        {s.status === "ativa" ? (
          <p className="text-sm text-zinc-600">Obrigado por assinar! Para trocar o cartão ou cancelar, fale com o suporte.</p>
        ) : COBRANCA_ATIVA && whats ? (
          <a href={whats} className="block rounded-xl bg-emerald-600 px-5 py-3 text-center font-semibold text-white hover:bg-marca-escura">Quero assinar</a>
        ) : (
          <p className="rounded-lg bg-zinc-100 px-4 py-3 text-center text-sm text-zinc-600">A assinatura abre em breve.</p>
        )}
      </Card>
    </div>
  );
}

export default function PaginaPlanos() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Meu plano</h1>
      <Suspense fallback={<Carregando />}>
        <Conteudo />
      </Suspense>
    </div>
  );
}
