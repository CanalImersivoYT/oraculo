import { custoComFallback } from "@/lib/calculos";
import type { obterNegocio } from "@/lib/negocio";

type Supa = Awaited<ReturnType<typeof obterNegocio>>["supabase"];
export type CustoProduto = { id: string; nome: string; custo: number; preco: number };

/** Custo atual de cada produto ativo (pela ficha ou pelo custo rápido). */
export async function custosDosProdutos(supabase: Supa, negocioId: string): Promise<Map<string, CustoProduto>> {
  const { data } = await supabase
    .from("produtos")
    .select("id, nome, preco_venda_centavos, custo_manual_centavos, ficha_itens(quantidade, ingredientes(preco_compra_centavos, quantidade_compra))")
    .eq("negocio_id", negocioId)
    .eq("ativo", true);
  return new Map(
    (data ?? []).map((p) => [
      p.id,
      {
        id: p.id,
        nome: p.nome,
        preco: p.preco_venda_centavos,
        custo: Math.round(
          custoComFallback(
            p.ficha_itens.map((i) => ({
              quantidade: Number(i.quantidade),
              precoCompraCentavos: i.ingredientes?.preco_compra_centavos ?? 0,
              quantidadeCompra: Number(i.ingredientes?.quantidade_compra ?? 1),
            })),
            p.custo_manual_centavos,
          ),
        ),
      },
    ]),
  );
}

export type AlertaCusto = { nome: string; custoAntes: number; custoAgora: number; preco: number; precoSugerido: number };

/** Produtos cujo custo subiu ao menos 1% entre duas fotos. Sugere o preço que mantém o mesmo lucro em reais. */
export function compararCustos(antes: Map<string, CustoProduto>, depois: Map<string, CustoProduto>): AlertaCusto[] {
  const alertas: AlertaCusto[] = [];
  for (const [id, a] of antes) {
    const d = depois.get(id);
    if (!d || a.custo <= 0 || d.custo <= a.custo * 1.01) continue;
    alertas.push({ nome: d.nome, custoAntes: a.custo, custoAgora: d.custo, preco: d.preco, precoSugerido: d.preco > 0 ? Math.ceil((d.preco + d.custo - a.custo) / 10) * 10 : 0 });
  }
  return alertas.sort((x, y) => y.custoAgora - y.custoAntes - (x.custoAgora - x.custoAntes));
}
