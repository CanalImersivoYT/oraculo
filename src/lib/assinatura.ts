import { COBRANCA_ATIVA } from "@/lib/oferta";

export type LinhaAssinatura = { status: string; teste_ate: string; pago_ate: string | null } | null;

export type Situacao = {
  status: "teste" | "ativa" | "atrasada" | "cancelada" | "sem";
  /** Pode usar tudo normalmente. */
  liberado: boolean;
  /** Dias até o fim do teste ou do período pago (0 = acaba hoje). */
  diasRestantes: number | null;
  ate: string | null;
};

const DIA = 24 * 60 * 60 * 1000;

/** Situação da assinatura. Sem a cobrança ligada, tudo fica liberado. */
export function situacaoAssinatura(linha: LinhaAssinatura, agora = new Date(), cobrancaAtiva = COBRANCA_ATIVA): Situacao {
  if (!linha) return { status: "sem", liberado: true, diasRestantes: null, ate: null };
  const status = linha.status as Situacao["status"];
  const ate = status === "teste" ? linha.teste_ate : linha.pago_ate;
  const fim = ate ? new Date(ate).getTime() : 0;
  const diasRestantes = ate ? Math.max(0, Math.ceil((fim - agora.getTime()) / DIA)) : null;
  const dentroDoPrazo = fim > agora.getTime();
  const liberado = !cobrancaAtiva || status === "ativa" || ((status === "teste" || status === "atrasada" || status === "cancelada") && dentroDoPrazo);
  return { status, liberado, diasRestantes, ate };
}
