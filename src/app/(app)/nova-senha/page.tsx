import { Card } from "@/components/ui/card";
import { definirNovaSenha } from "../../(auth)/actions";
import { FormAuth } from "../../(auth)/form-auth";

export const metadata = { title: "Nova senha | Oráculo" };

export default function PaginaNovaSenha() {
  return (
    <Card className="mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-semibold">Criar nova senha</h1>
      <FormAuth
        acao={definirNovaSenha}
        textoBotao="Salvar nova senha"
        campos={[
          { nome: "senha", rotulo: "Nova senha", tipo: "password", autoComplete: "new-password", minLength: 8, dica: "Mínimo de 8 caracteres." },
          { nome: "confirmacao", rotulo: "Repita a nova senha", tipo: "password", autoComplete: "new-password", minLength: 8 },
        ]}
      />
    </Card>
  );
}
