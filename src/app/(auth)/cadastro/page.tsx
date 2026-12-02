import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cadastrar } from "../actions";
import { FormAuth } from "../form-auth";

export const metadata = { title: "Criar conta | Oráculo" };

export default function PaginaCadastro() {
  return (
    <Card>
      <h1 className="mb-1 text-xl font-semibold">Criar conta</h1>
      <p className="mb-5 text-sm text-zinc-600">Leva menos de um minuto.</p>
      <FormAuth
        acao={cadastrar}
        textoBotao="Criar conta"
        campos={[
          { nome: "nomeNegocio", rotulo: "Nome do negócio", placeholder: "Ex.: Burger do Zé" },
          { nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email" },
          { nome: "senha", rotulo: "Senha", tipo: "password", autoComplete: "new-password", minLength: 8, dica: "Mínimo de 8 caracteres." },
        ]}
      />
      <p className="mt-5 text-center text-sm text-zinc-600">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-medium text-emerald-700 underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </Card>
  );
}
