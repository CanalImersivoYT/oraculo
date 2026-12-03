import Link from "next/link";
import { InstalarApp } from "@/components/instalar-app";
import { Instrucao } from "@/components/instrucao";
import { Suspense } from "react";
import { Carregando } from "@/components/carregando";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { centavosParaCampo } from "@/lib/formato";
import { obterNegocio } from "@/lib/negocio";
import { alternarCanal } from "./actions";
import { FormApagar, FormCanal, FormNegocio } from "./forms";

export const metadata = { title: "Ajustes | Oráculo" };

async function Conteudo() {
  const { supabase, negocio, email } = await obterNegocio();
  const { data: canais } = await supabase
    .from("canais")
    .select("id, nome, taxa_percentual, taxa_fixa_centavos, ativo")
    .eq("negocio_id", negocio.id)
    .order("criado_em");

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
      <div className="space-y-4">
        <Card className="space-y-4">
          <h2 className="font-semibold">Canais de venda e taxas</h2>
          <p className="text-sm text-zinc-600">
            Coloque a taxa que você paga de verdade. No iFood ela muda conforme o plano (com ou sem entrega do iFood, pagamento
            online). Confira no seu contrato ou no Portal do Parceiro.
          </p>
          <ul className="space-y-4">
            {(canais ?? []).map((c) => (
              <li key={c.id} className={c.ativo ? "" : "opacity-60"}>
                <FormCanal
                  sufixo={c.id}
                  canal={{
                    id: c.id,
                    nome: c.nome,
                    taxaPercentual: String(Number(c.taxa_percentual)).replace(".", ","),
                    taxaFixa: centavosParaCampo(c.taxa_fixa_centavos),
                  }}
                />
                <form action={alternarCanal} className="mt-1">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="ativo" value={String(!c.ativo)} />
                  <Button variante="fantasma" className="h-8 px-2 text-xs text-zinc-500">
                    {c.ativo ? "Esconder este canal" : "Voltar a usar este canal"}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
          <div className="border-t border-zinc-100 pt-4">
            <p className="mb-2 text-sm font-medium">Novo canal</p>
            <FormCanal sufixo="novo" />
          </div>
          <p className="text-xs text-zinc-500">Mudar a taxa vale para os próximos pedidos. Os pedidos já lançados ficam com a taxa da época.</p>
        </Card>
      </div>
      <div className="space-y-4">
        <Card className="space-y-3">
          <h2 className="font-semibold">Seu negócio</h2>
          <FormNegocio nome={negocio.nome} />
          {email && <p className="text-xs text-zinc-500">Conta: {email}</p>}
        </Card>
        <Card className="grid grid-cols-2 gap-2 text-sm">
          <Link href="/planos" className="rounded-lg border border-zinc-300 px-3 py-2.5 text-center font-medium hover:bg-zinc-50">Meu plano</Link>
          <Link href="/ajuda" className="rounded-lg border border-zinc-300 px-3 py-2.5 text-center font-medium hover:bg-zinc-50">Ajuda e suporte</Link>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-semibold">Baixar meus dados</h2>
          <p className="text-sm text-zinc-600">Planilhas que abrem no Excel ou no Google Planilhas. Bom para o contador e para guardar uma cópia.</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[["pedidos", "Pedidos"], ["produtos", "Produtos"], ["insumos", "Insumos"], ["despesas", "Despesas"]].map(([t, r]) => (
              <a key={t} href={`/exportar/${t}`} download className="rounded-lg border border-zinc-300 px-3 py-2 text-center font-medium hover:bg-zinc-50">⬇ {r}</a>
            ))}
          </div>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-semibold">Instalar no celular</h2>
          <InstalarApp />
        </Card>
        <Card className="space-y-3 border-red-200">
          <h2 className="font-semibold text-red-800">Começar do zero</h2>
          <p className="text-sm text-zinc-600">Apaga pedidos, produtos, insumos, compras, despesas e planejamentos. Útil depois de testar com os dados de exemplo. Não dá para desfazer.</p>
          <FormApagar />
        </Card>
      </div>
    </div>
  );
}

export default function PaginaAjustes() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Ajustes</h1>
      <Instrucao id="ajustes" passos={[
          "Mude o nome do seu negócio.",
          "Confira a taxa de cada canal de venda (% e valor fixo por pedido). Crie canais novos ou esconda os que não usa.",
          "Mudar uma taxa vale só para os próximos pedidos.",
          "Testou com os dados de exemplo? Use Começar do zero para apagar tudo.",
        ]} />
      <Suspense fallback={<Carregando />}>
        <Conteudo />
      </Suspense>
    </div>
  );
}
