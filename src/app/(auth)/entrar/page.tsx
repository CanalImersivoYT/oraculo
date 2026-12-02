import Link from "next/link";
import { Card } from "@/components/ui/card";
import { entrar } from "../actions";
import { FormAuth } from "../form-auth";

export const metadata = { title: "Entrar | Oráculo" };

export default function PaginaEntrar() {
  return (
    <Card>
      <h1 className="mb-1 text-xl font-semibold">Entrar</h1>
      <p className="mb-5 text-sm text-zinc-600">Veja quanto você lucra de verdade.</p>
      <FormAuth
        acao={entrar}
        textoBotao="Entrar"
        campos={[
          { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email" },
          { nome: "senha", rotulo: "Senha", tipo: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="mt-3 text-center text-sm">
        <Link href="/recuperar-senha" className="text-zinc-600 underline-offset-4 hover:underline">Esqueci minha senha</Link>
      </p>
      <p className="mt-3 text-center text-sm text-zinc-600">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </p>
    </Card>
  );
}
