import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <h1 className="text-xl font-semibold">Não encontramos essa página</h1>
      <p className="mt-2 text-sm text-zinc-600">Ela pode ter sido excluída ou o link está errado.</p>
      <Link href="/painel" className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:underline">
        Voltar ao painel
      </Link>
    </div>
  );
}
