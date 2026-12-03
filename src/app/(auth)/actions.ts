"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { criarClienteServidor } from "@/lib/supabase/server";

// "valores" devolve o que foi digitado, pois o React limpa o formulário após a ação.
export type EstadoForm = { erro?: string; aviso?: string; valores?: Record<string, string> };

function valoresSemSenha(form: FormData) {
  const v: Record<string, string> = {};
  for (const [k, val] of form) if (k !== "senha" && typeof val === "string") v[k] = val;
  return v;
}

const esquemaEntrar = z.object({
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(1, "Informe a senha."),
});

const esquemaCadastro = z.object({
  nomeNegocio: z.string().trim().min(2, "Informe o nome do seu negócio.").max(120),
  email: z.email("Informe um e-mail válido."),
  senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

export async function entrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = esquemaEntrar.safeParse(Object.fromEntries(form));
  if (!dados.success) return { erro: dados.error.issues[0].message, valores: valoresSemSenha(form) };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: dados.data.email,
    password: dados.data.senha,
  });
  if (error) {
    if (error.code === "email_not_confirmed") return { erro: "Confirme seu e-mail antes de entrar.", valores: valoresSemSenha(form) };
    return { erro: "E-mail ou senha incorretos.", valores: valoresSemSenha(form) };
  }
  revalidatePath("/", "layout");
  redirect("/painel");
}

export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = esquemaCadastro.safeParse(Object.fromEntries(form));
  if (!dados.success) return { erro: dados.error.issues[0].message, valores: valoresSemSenha(form) };

  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: dados.data.email,
    password: dados.data.senha,
    options: {
      data: { nome_negocio: dados.data.nomeNegocio },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/auth/confirmar?proximo=/boas-vindas`,
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { erro: "Já existe uma conta com esse e-mail.", valores: valoresSemSenha(form) };
    if (error.code === "weak_password") return { erro: "Senha fraca. Use pelo menos 8 caracteres.", valores: valoresSemSenha(form) };
    return { erro: "Não foi possível criar a conta. Tente de novo.", valores: valoresSemSenha(form) };
  }
  if (!data.session) return { aviso: "Conta criada! Enviamos um link para seu e-mail. Clique nele para entrar." };
  revalidatePath("/", "layout");
  redirect("/boas-vindas");
}

export async function sair() {
  const supabase = await criarClienteServidor();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/entrar");
}

const esquemaEmail = z.object({ email: z.email("Informe um e-mail válido.") });

export async function pedirNovaSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = esquemaEmail.safeParse(Object.fromEntries(form));
  if (!dados.success) return { erro: dados.error.issues[0].message, valores: valoresSemSenha(form) };
  const supabase = await criarClienteServidor();
  await supabase.auth.resetPasswordForEmail(dados.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/auth/confirmar?proximo=/nova-senha`,
  });
  // Mesma resposta exista ou não a conta, para não revelar quem é cliente.
  return { aviso: "Se esse e-mail tiver conta, enviamos um link para criar uma nova senha." };
}

const esquemaNovaSenha = z
  .object({ senha: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."), confirmacao: z.string() })
  .refine((d) => d.senha === d.confirmacao, { message: "As senhas não são iguais." });

export async function definirNovaSenha(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = esquemaNovaSenha.safeParse(Object.fromEntries(form));
  if (!dados.success) return { erro: dados.error.issues[0].message };
  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: dados.data.senha });
  if (error) {
    if (error.code === "same_password") return { erro: "Use uma senha diferente da anterior." };
    return { erro: "Não foi possível trocar a senha. Peça um novo link." };
  }
  revalidatePath("/", "layout");
  redirect("/painel");
}
