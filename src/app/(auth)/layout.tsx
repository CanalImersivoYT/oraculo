import { ChaveTema } from "@/components/chave-tema";

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-zinc-50 px-4 py-10">
      <ChaveTema className="absolute top-3 right-3" />
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-2xl font-bold tracking-tight text-zinc-900">
          Oráculo<span className="text-emerald-600">.</span>
        </p>
        {children}
      </div>
    </main>
  );
}
