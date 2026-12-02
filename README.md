# Oráculo

Gestão financeira para lanchonetes, hamburguerias e pizzarias: custo de cada lanche pela ficha técnica,
preço com a taxa do iFood, registro de pedidos, despesas e painel de lucro.

Detalhes do produto, decisões técnicas e como rodar localmente: veja [PROJETO.md](PROJETO.md).

## Rodar localmente
1. `npm install`
2. Docker ligado, depois `npx supabase start` (aplica as migrations de `supabase/migrations`)
3. Copie `.env.example` para `.env.local` com a URL e a chave publishable que o comando acima mostra
4. `npm run dev` e abra http://localhost:3000

## Comandos
- `npm test`: testes das contas (custo, preço, margem, despesas, datas)
- `npm run build`: build de produção
- `npm run tipos`: gera os tipos do banco a partir do Supabase local
