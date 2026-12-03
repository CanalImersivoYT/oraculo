import { formatarHora } from "@/lib/datas";
import { obterNegocio } from "@/lib/negocio";

// Baixa os dados do negócio em planilha (CSV no padrão do Excel brasileiro: ponto e vírgula e vírgula decimal).
const reais = (c: number) => (c / 100).toFixed(2).replace(".", ",");
const num = (n: number) => String(n).replace(".", ",");
function csv(cabecalho: string[], linhas: (string | number)[][]) {
  const esc = (v: string | number) => {
    const t = String(v ?? "");
    return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return "﻿" + [cabecalho, ...linhas].map((l) => l.map(esc).join(";")).join("\r\n");
}

export async function GET(_: Request, { params }: RouteContext<"/exportar/[tipo]">) {
  const { tipo } = await params;
  const { supabase, negocio } = await obterNegocio();
  let conteudo: string;

  if (tipo === "pedidos") {
    const { data } = await supabase
      .from("pedidos")
      .select("data_hora, total_centavos, desconto_centavos, taxa_canal_centavos, custo_centavos, entrega_centavos, observacao, canais(nome), pedido_itens(nome_produto, quantidade)")
      .eq("negocio_id", negocio.id)
      .order("data_hora", { ascending: false })
      .limit(20000);
    conteudo = csv(
      ["Data", "Hora", "Canal", "Itens", "Total (R$)", "Desconto (R$)", "Taxa do canal (R$)", "Custo (R$)", "Entrega (R$)", "Lucro bruto (R$)", "Observação"],
      (data ?? []).map((p) => [
        new Intl.DateTimeFormat("pt-BR", { timeZone: negocio.fuso, dateStyle: "short" }).format(new Date(p.data_hora)),
        formatarHora(p.data_hora, negocio.fuso),
        p.canais?.nome ?? "",
        p.pedido_itens.map((i) => `${i.quantidade}x ${i.nome_produto}`).join(", "),
        reais(p.total_centavos),
        reais(p.desconto_centavos),
        reais(p.taxa_canal_centavos),
        reais(p.custo_centavos),
        reais(p.entrega_centavos),
        reais(p.total_centavos - p.taxa_canal_centavos - p.custo_centavos - p.entrega_centavos),
        p.observacao ?? "",
      ]),
    );
  } else if (tipo === "produtos") {
    const { data } = await supabase.from("produtos").select("nome, categoria, preco_venda_centavos, custo_manual_centavos, ativo").eq("negocio_id", negocio.id).order("nome");
    conteudo = csv(
      ["Produto", "Categoria", "Preço de venda (R$)", "Custo rápido (R$)", "Ativo"],
      (data ?? []).map((p) => [p.nome, p.categoria ?? "", reais(p.preco_venda_centavos), p.custo_manual_centavos === null ? "" : reais(p.custo_manual_centavos), p.ativo ? "sim" : "não"]),
    );
  } else if (tipo === "insumos") {
    const { data } = await supabase.from("ingredientes").select("nome, unidade_base, quantidade_compra, preco_compra_centavos, eh_preparo").eq("negocio_id", negocio.id).order("nome");
    conteudo = csv(
      ["Insumo", "Tipo", "Quantidade comprada", "Unidade", "Preço pago (R$)"],
      (data ?? []).map((i) => [i.nome, i.eh_preparo ? "receita base" : "insumo", num(Number(i.quantidade_compra)), i.unidade_base, reais(i.preco_compra_centavos)]),
    );
  } else if (tipo === "despesas") {
    const { data } = await supabase.from("despesas").select("data, fim, tipo, categoria, descricao, valor_centavos").eq("negocio_id", negocio.id).order("data", { ascending: false });
    conteudo = csv(
      ["Data", "Tipo", "Categoria", "Descrição", "Valor (R$)", "Até"],
      (data ?? []).map((d) => [d.data, d.tipo, d.categoria, d.descricao, reais(d.valor_centavos), d.fim ?? ""]),
    );
  } else {
    return new Response("Não encontrado", { status: 404 });
  }

  return new Response(conteudo, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="oraculo-${tipo}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
