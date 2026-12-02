import Link from "next/link";
import { carregarBase } from "../dados";
import { EditorProduto } from "../editor-produto";

export const metadata = { title: "Novo produto | Oráculo" };

export default async function PaginaNovoProduto() {
  const { ingredientes, canais } = await carregarBase();
  return (
    <div className="space-y-4">
      <Link href="/produtos" className="text-sm text-emerald-700 hover:underline">← Produtos</Link>
      <h1 className="text-2xl font-semibold">Novo produto</h1>
      <EditorProduto ingredientes={ingredientes} canais={canais} />
    </div>
  );
}
