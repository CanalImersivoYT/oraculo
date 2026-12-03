import Link from "next/link";
import { EMAIL_SUPORTE, EMPRESA, WHATSAPP_SUPORTE, linkWhatsApp } from "@/lib/oferta";

export function PaginaTexto({ titulo, atualizado, children }: { titulo: string; atualizado: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900">
      <header className="border-b border-zinc-200 bg-cartao">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold">Oráculo<span className="text-emerald-600">.</span></Link>
          <Link href="/cadastro" className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-marca-escura">Testar grátis</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">{titulo}</h1>
        <p className="mt-1 text-sm text-zinc-500">Atualizado em {atualizado}</p>
        <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-zinc-700 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-zinc-900 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
          {children}
        </div>
        <Contato />
      </main>
    </div>
  );
}

export function Contato() {
  return (
    <section className="mt-10 rounded-2xl border border-zinc-200 bg-cartao p-5 text-sm">
      <h2 className="font-semibold">Fale com a gente</h2>
      <ul className="mt-2 space-y-1 text-zinc-600">
        {EMPRESA.nome && <li>{EMPRESA.nome}{EMPRESA.cnpj && `, CNPJ ${EMPRESA.cnpj}`}</li>}
        {EMAIL_SUPORTE && <li>E-mail: <a className="underline" href={`mailto:${EMAIL_SUPORTE}`}>{EMAIL_SUPORTE}</a></li>}
        {WHATSAPP_SUPORTE && <li>WhatsApp: <a className="underline" href={linkWhatsApp("Oi! Tenho uma dúvida sobre o Oráculo.")}>falar agora</a></li>}
        {!EMAIL_SUPORTE && !WHATSAPP_SUPORTE && <li>Pelo menu Ajustes, dentro do aplicativo.</li>}
      </ul>
    </section>
  );
}
