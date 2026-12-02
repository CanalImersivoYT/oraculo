import { Card } from "@/components/ui/card";
import { obterNegocio } from "@/lib/negocio";

export const metadata = { title: "Painel | Oráculo" };

export default async function PaginaPainel() {
  const { supabase, negocio } = await obterNegocio();
  const { data: canais } = await supabase
    .from("canais")
    .select("id, nome, taxa_percentual")
    .eq("negocio_id", negocio.id)
    .order("criado_em");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Olá, {negocio.nome}!</h1>
        <p className="text-sm text-zinc-600">Seu painel de faturamento e lucro aparece aqui assim que você lançar pedidos.</p>
      </div>
      <Card>
        <h2 className="mb-3 font-semibold">Seus canais de venda</h2>
        <ul className="divide-y divide-zinc-100">
          {canais?.map((c) => (
            <li key={c.id} className="flex justify-between py-2 text-sm">
              <span>{c.nome}</span>
              <span className="text-zinc-600">taxa {Number(c.taxa_percentual).toLocaleString("pt-BR")}%</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
