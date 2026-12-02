import Link from "next/link";
import { Card } from "@/components/ui/card";
import { pedirNovaSenha } from "../actions";
import { FormAuth } from "../form-auth";

export const metadata = { title: "Recuperar senha | Oráculo" };

export default function PaginaRecuperarSenha() {
  return (
    <Card>
      <h1 className="mb-1 text-xl font-semibold">Esqueci minha senha</h1>
      <p className="mb-5 text-sm text-zinc-600">Enviamos um link para você criar uma nova.</p>
      <FormAuth
        acao={pedirNovaSenha}
        textoBotao="Enviar link"
        campos={[{ nome: "email", rotulo: "E-mail", tipo: "email", autoComplete: "email" }]}
      />
      <p className="mt-5 text-center text-sm">
        <Link href="/entrar" className="font-medium text-emerald-700 underline-offset-4 hover:underline">Voltar para entrar</Link>
      </p>
    </Card>
  );
}
