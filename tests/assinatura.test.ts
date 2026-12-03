import { describe, expect, it } from "vitest";
import { situacaoAssinatura } from "@/lib/assinatura";

const agora = new Date("2026-12-10T12:00:00Z");

describe("situacaoAssinatura", () => {
  it("teste dentro do prazo fica liberado e conta os dias", () => {
    const s = situacaoAssinatura({ status: "teste", teste_ate: "2026-12-13T12:00:00Z", pago_ate: null }, agora, true);
    expect(s).toMatchObject({ liberado: true, diasRestantes: 3 });
  });
  it("teste vencido bloqueia só com a cobrança ligada", () => {
    const linha = { status: "teste", teste_ate: "2026-12-09T12:00:00Z", pago_ate: null };
    expect(situacaoAssinatura(linha, agora, true).liberado).toBe(false);
    expect(situacaoAssinatura(linha, agora, false).liberado).toBe(true);
  });
  it("assinatura ativa fica liberada", () => {
    expect(situacaoAssinatura({ status: "ativa", teste_ate: "2026-01-01T00:00:00Z", pago_ate: "2026-12-01T00:00:00Z" }, agora, true).liberado).toBe(true);
  });
  it("cancelada vale até o fim do período pago", () => {
    expect(situacaoAssinatura({ status: "cancelada", teste_ate: "2026-01-01T00:00:00Z", pago_ate: "2026-12-20T00:00:00Z" }, agora, true).liberado).toBe(true);
    expect(situacaoAssinatura({ status: "cancelada", teste_ate: "2026-01-01T00:00:00Z", pago_ate: "2026-12-01T00:00:00Z" }, agora, true).liberado).toBe(false);
  });
});
