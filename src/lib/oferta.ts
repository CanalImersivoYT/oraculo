// Oferta e contato. Mude aqui e vale para a página de venda, planos e termos.
export const OFERTA = {
  precoMensalCentavos: 5900,
  precoFundadorCentavos: 3900,
  diasTeste: 7,
  vagasFundador: 50,
};

/** Número de WhatsApp do suporte, só dígitos com DDI (ex.: 5511999999999). Vazio = botão escondido. */
export const WHATSAPP_SUPORTE = (process.env.NEXT_PUBLIC_WHATSAPP_SUPORTE ?? "").replace(/\D/g, "");
export const EMAIL_SUPORTE = process.env.NEXT_PUBLIC_EMAIL_SUPORTE ?? "";
/** Liga o bloqueio quando o teste acaba. Fica desligado até a cobrança estar configurada. */
export const COBRANCA_ATIVA = process.env.COBRANCA_ATIVA === "1";

export const linkWhatsApp = (texto: string) => (WHATSAPP_SUPORTE ? `https://wa.me/${WHATSAPP_SUPORTE}?text=${encodeURIComponent(texto)}` : "");

/** Dados de quem vende, para os termos. Vazio = linha escondida. */
export const EMPRESA = {
  nome: process.env.NEXT_PUBLIC_EMPRESA_NOME ?? "",
  cnpj: process.env.NEXT_PUBLIC_EMPRESA_CNPJ ?? "",
};
