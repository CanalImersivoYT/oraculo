import Image from "next/image";
import Link from "next/link";
import { formatarMoeda } from "@/lib/formato";
import { OFERTA, WHATSAPP_SUPORTE, linkWhatsApp } from "@/lib/oferta";

export const metadata = {
  title: "Oráculo | Saiba quanto você lucra em cada lanche",
  description: "Custo de cada lanche, preço certo no iFood e lucro do mês, no celular. Para hamburguerias, pizzarias, lanchonetes e marmitarias.",
};

const DORES = [
  { titulo: "O iFood come mais do que parece", texto: "Comissão, taxa de pagamento e cupom: num lanche de R$ 30, até R$ 8 ficam pelo caminho. Sem conta, o preço fica no chute." },
  { titulo: "O preço dos insumos muda toda semana", texto: "A carne sobe, o queijo sobe, e o cardápio continua igual. O lucro some sem ninguém perceber." },
  { titulo: "Planilha dá trabalho e fica parada", texto: "Ninguém atualiza planilha no meio do expediente. No fim do mês, a pergunta é a mesma: sobrou dinheiro?" },
];

const PASSOS = [
  { n: "1", titulo: "Escolha o que você vende", texto: "Hamburgueria, pizzaria, lanchonete ou marmitaria. Os insumos comuns já vêm prontos, você só ajusta o preço." },
  { n: "2", titulo: "Monte seus produtos", texto: "Diga quanto vai de cada insumo. O Oráculo mostra o custo e o lucro em cada canal, na hora." },
  { n: "3", titulo: "Lance os pedidos", texto: "Dois toques por pedido. O painel mostra faturamento, lucro, mais vendidos e para onde vai cada real." },
];

const RECURSOS = [
  ["🍔", "Custo de cada lanche", "Ficha técnica com insumos e receitas base (molho, massa). Ou digite o custo direto."],
  ["📱", "Lucro por canal", "iFood, balcão e WhatsApp com a taxa de cada um. Veja onde vale mais vender."],
  ["🎯", "Preço certo", "Diga quanto quer lucrar, em % ou em reais, e o Oráculo sugere o preço em cada canal."],
  ["🛒", "Compras atualizam o custo", "Registrou a compra, o custo dos produtos muda sozinho. Se algo subir, você é avisado."],
  ["📊", "Painel do mês", "Faturamento, lucro líquido, despesas, ranking de produtos e gráficos fáceis de ler."],
  ["📤", "Fechamento no WhatsApp", "Mande o resumo do dia para o sócio com um toque. Baixe tudo em planilha quando quiser."],
] as const;

const PERGUNTAS = [
  ["Preciso instalar alguma coisa?", "Não. Funciona no navegador do celular ou do computador. Se quiser, coloca o ícone na tela inicial e abre como um aplicativo."],
  ["Funciona com o iFood?", "Você lança os pedidos do iFood em dois toques e o Oráculo já desconta a comissão. A ligação automática com o iFood está nos nossos planos."],
  ["Meus dados ficam seguros?", "Cada negócio só enxerga os próprios dados, guardados em servidor no Brasil, com conexão criptografada. Você pode baixar ou apagar tudo quando quiser."],
  ["Como funciona o teste grátis?", `São ${OFERTA.diasTeste} dias com tudo liberado, sem cartão. Depois, se gostar, assina. Se não, não paga nada.`],
  ["Posso cancelar quando quiser?", "Sim. Sem multa e sem fidelidade."],
] as const;

export default function PaginaVenda() {
  const contato = linkWhatsApp("Oi! Quero saber mais sobre o Oráculo.");
  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-cartao/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <span className="text-lg font-bold">Oráculo<span className="text-emerald-600">.</span></span>
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/entrar" className="rounded-md px-3 py-1.5 text-zinc-700 hover:bg-zinc-100">Entrar</Link>
            <Link href="/cadastro" className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-marca-escura">Testar grátis</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div className="space-y-5">
            <p className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Para hamburguerias, pizzarias, lanchonetes e marmitarias</p>
            <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-5xl">Saiba quanto você lucra <span className="text-emerald-600">de verdade</span> em cada lanche.</h1>
            <p className="text-lg text-zinc-600">Custo de cada produto, preço certo no iFood e lucro do mês. Tudo no celular, sem planilha.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/cadastro" className="rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-marca-escura">Testar {OFERTA.diasTeste} dias grátis</Link>
              <a href="#como-funciona" className="rounded-xl border border-zinc-300 bg-cartao px-6 py-3.5 text-base font-medium hover:bg-zinc-50">Ver como funciona</a>
            </div>
            <p className="text-sm text-zinc-500">Sem cartão de crédito. Pronto em 3 minutos.</p>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <Image src="/landing/painel.png" alt="Painel do Oráculo com faturamento, lucro e gráfico de para onde vai o dinheiro" width={1200} height={900} priority className="rounded-2xl border border-zinc-200 shadow-xl" />
            <Image src="/landing/produto-celular.png" alt="Tela de produto no celular mostrando custo e lucro em cada canal" width={390} height={664} className="absolute -bottom-10 -left-6 hidden w-36 rounded-2xl border-4 border-zinc-900 shadow-2xl sm:block" />
          </div>
        </section>

        <section className="bg-cartao py-14">
          <div className="mx-auto max-w-6xl space-y-8 px-4">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Vender muito não é o mesmo que lucrar</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {DORES.map((d) => (
                <div key={d.titulo} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                  <h3 className="font-semibold">{d.titulo}</h3>
                  <p className="mt-2 text-sm text-zinc-600">{d.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-16 space-y-8 px-4 py-14">
          <h2 className="text-center text-2xl font-bold md:text-3xl">Como funciona</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {PASSOS.map((p) => (
              <li key={p.n} className="rounded-2xl border border-zinc-200 bg-cartao p-5 shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">{p.n}</span>
                <h3 className="mt-3 font-semibold">{p.titulo}</h3>
                <p className="mt-1 text-sm text-zinc-600">{p.texto}</p>
              </li>
            ))}
          </ol>
          <div className="grid items-center gap-6 md:grid-cols-2">
            <Image src="/landing/pedido-celular.png" alt="Lançamento de pedido em dois toques no celular" width={390} height={664} className="mx-auto w-56 rounded-3xl border-4 border-zinc-900 shadow-xl" />
            <div className="space-y-3">
              <h3 className="text-xl font-semibold">Pedido em dois toques</h3>
              <p className="text-zinc-600">Os mais vendidos ficam no topo e o canal é lembrado. Toque no produto, toque em registrar. Errou? Tem desfazer.</p>
              <p className="text-zinc-600">No fim do dia, mande o fechamento pelo WhatsApp: pedidos, vendas, lucro e o campeão de vendas.</p>
            </div>
          </div>
        </section>

        <section className="bg-cartao py-14">
          <div className="mx-auto max-w-6xl space-y-8 px-4">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Tudo o que você precisa, nada que atrapalhe</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {RECURSOS.map(([icone, titulo, texto]) => (
                <div key={titulo} className="rounded-2xl border border-zinc-200 p-5">
                  <span className="text-2xl" aria-hidden>{icone}</span>
                  <h3 className="mt-2 font-semibold">{titulo}</h3>
                  <p className="mt-1 text-sm text-zinc-600">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="preco" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-14">
          <div className="mx-auto max-w-md rounded-3xl border-2 border-emerald-500 bg-cartao p-7 text-center shadow-lg">
            <p className="text-sm font-semibold text-emerald-700">Preço de fundador para os {OFERTA.vagasFundador} primeiros</p>
            <p className="mt-3 text-zinc-500 line-through">{formatarMoeda(OFERTA.precoMensalCentavos)}/mês</p>
            <p className="text-5xl font-bold">{formatarMoeda(OFERTA.precoFundadorCentavos)}<span className="text-lg font-medium text-zinc-500">/mês</span></p>
            <p className="mt-2 text-sm text-zinc-600">O preço de fundador fica igual enquanto você for assinante.</p>
            <ul className="mt-5 space-y-2 text-left text-sm">
              {["Produtos, insumos e pedidos sem limite", "Painel com lucro real e gráficos", "Alertas quando o custo sobe", "Planilhas para o contador", "Suporte pelo WhatsApp"].map((t) => (
                <li key={t} className="flex gap-2"><span className="text-emerald-600">✓</span>{t}</li>
              ))}
            </ul>
            <Link href="/cadastro" className="mt-6 block rounded-xl bg-emerald-600 px-6 py-3.5 font-semibold text-white hover:bg-marca-escura">Começar {OFERTA.diasTeste} dias grátis</Link>
            <p className="mt-2 text-xs text-zinc-500">Sem cartão no teste. Cancele quando quiser.</p>
          </div>
        </section>

        <section className="bg-cartao py-14">
          <div className="mx-auto max-w-3xl space-y-6 px-4">
            <h2 className="text-center text-2xl font-bold md:text-3xl">Perguntas frequentes</h2>
            <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200">
              {PERGUNTAS.map(([p, r]) => (
                <details key={p} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                    {p}<span className="text-zinc-400 transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-2 text-sm text-zinc-600">{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 text-center">
          <h2 className="text-2xl font-bold md:text-3xl">Descubra hoje quanto sobra em cada venda</h2>
          <Link href="/cadastro" className="mt-5 inline-block rounded-xl bg-emerald-600 px-8 py-3.5 font-semibold text-white hover:bg-marca-escura">Testar grátis</Link>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-cartao">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-zinc-600">
          <span>© 2026 Oráculo</span>
          <nav className="flex flex-wrap gap-4">
            <Link href="/termos" className="hover:underline">Termos de uso</Link>
            <Link href="/privacidade" className="hover:underline">Privacidade</Link>
            {WHATSAPP_SUPORTE && <a href={contato} className="hover:underline">Fale com a gente</a>}
          </nav>
        </div>
      </footer>
    </div>
  );
}
