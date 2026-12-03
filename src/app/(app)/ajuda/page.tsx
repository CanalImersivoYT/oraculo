import Link from "next/link";
import { Card } from "@/components/ui/card";
import { EMAIL_SUPORTE, linkWhatsApp } from "@/lib/oferta";

export const metadata = { title: "Ajuda | Oráculo" };

const DUVIDAS: { p: string; r: React.ReactNode }[] = [
  { p: "Por onde eu começo?", r: <>Cadastre seus insumos com o preço que você paga, monte os produtos dizendo quanto vai de cada insumo e comece a lançar os pedidos. Se preferir, use o <Link className="underline" href="/boas-vindas">assistente de início</Link>.</> },
  { p: "Não sei a ficha técnica do meu lanche. E agora?", r: "No produto, escolha \"Custo rápido\" e digite quanto você acha que gasta. Dá para trocar pela ficha completa depois." },
  { p: "Como o custo é atualizado?", r: <>Registre cada compra em <Link className="underline" href="/insumos/compras">Meus insumos, Compras</Link>. O custo de cada insumo passa a ser o preço da última compra, e os produtos mudam sozinhos. Se algum produto ficar mais caro, aparece um aviso com o preço sugerido.</> },
  { p: "Qual taxa do iFood eu coloco?", r: <>A do seu contrato. No plano básico (entrega sua) costuma ser 12%, no de entrega do iFood 23%, e o pagamento online soma mais 3,2%. Ajuste em <Link className="underline" href="/configuracoes">Ajustes</Link>.</> },
  { p: "Lancei um pedido errado.", r: "Logo depois de registrar aparece \"Desfazer\". Mais tarde, na lista de pedidos do dia, toque no × ao lado do pedido." },
  { p: "Compra de insumo entra como despesa?", r: "Não. O custo dos insumos já entra no lucro de cada pedido. Em Despesas ficam só as contas fixas e variáveis do negócio: aluguel, luz, gás, salários, embalagem avulsa." },
  { p: "Como mando o fechamento do dia?", r: "Em Pedidos, no fim da lista do dia, toque em \"Enviar fechamento no WhatsApp\"." },
  { p: "Como levo os dados para o contador?", r: <>Em <Link className="underline" href="/configuracoes">Ajustes</Link>, “Baixar meus dados”. As planilhas abrem no Excel e no Google Planilhas.</> },
  { p: "Posso usar no celular como aplicativo?", r: <>Pode. Em <Link className="underline" href="/configuracoes">Ajustes</Link>, veja “Instalar no celular”.</> },
];

export default function PaginaAjuda() {
  const whats = linkWhatsApp("Oi! Preciso de ajuda com o Oráculo.");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Ajuda</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_20rem] md:items-start">
        <Card className="divide-y divide-zinc-100 p-0">
          {DUVIDAS.map((d) => (
            <details key={d.p} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {d.p}<span className="text-zinc-400 transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-2 text-sm text-zinc-600">{d.r}</p>
            </details>
          ))}
        </Card>
        <Card className="space-y-3">
          <h2 className="font-semibold">Fale com a gente</h2>
          {whats ? (
            <a href={whats} target="_blank" rel="noreferrer" className="block rounded-xl bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-marca-escura">Chamar no WhatsApp</a>
          ) : null}
          {EMAIL_SUPORTE && <a href={`mailto:${EMAIL_SUPORTE}`} className="block text-center text-sm underline">{EMAIL_SUPORTE}</a>}
          {!whats && !EMAIL_SUPORTE && <p className="text-sm text-zinc-600">O canal de suporte está sendo configurado.</p>}
          <p className="text-xs text-zinc-500">Respondemos em horário comercial, de segunda a sábado.</p>
          <div className="flex gap-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
            <Link href="/termos" className="underline">Termos de uso</Link>
            <Link href="/privacidade" className="underline">Privacidade</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
