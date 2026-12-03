# ORACULO (nome provisório)

## Status atual
Fase: 5 concluída e no ar em https://oraculo-jonas-santos.vercel.app (Vercel, região São Paulo + Supabase São Paulo). Próximo: Jonas testar cadastro real; depois Fase 6 | Última atualização: 02/12/2026

## Cliente ideal (ICP)
Pequeno negócio de comida preparada (hamburgueria, lanchonete, pizzaria), que vende muito pelo iFood e hoje controla tudo em planilha (ou não controla).

## Dor principal (nas palavras do cliente)
"Vendo bastante, mas não sei quanto lucro em cada lanche nem quanto sobrou no fim do mês." Nota da dor: 7/10.

## Promessa / transformação
Saber o lucro real de cada item e do mês, já descontando a taxa do iFood.

## Oferta
Adiada pelo Jonas (fará quando for escalar publicidade). Rascunho: R$59/mês, fundadores R$39.

## Escopo do MVP (o que entra)
1. Cadastro e login do dono
2. Ingredientes com preço de compra e unidade
3. Ficha técnica: monta o produto e vê o custo
4. Calculadora de preço (por margem desejada ou por preço de venda), mostrando lucro ou prejuízo já com a taxa do iFood
5. Registro manual de pedidos
6. Despesas fixas e variáveis
7. Painel: faturamento, lucro, nº de pedidos, ranking de mais vendidos, filtros dia/semana/mês/ano
Responsivo e mobile-first.

## Depois do lançamento (o que ficou de fora)
Integração iFood, multiusuário (funcionários), estoque, app nativo.

## Stack e decisões técnicas (com o porquê)
| Decisão | Porquê |
|---|---|
| Next.js (App Router) + TypeScript | Front e back no mesmo projeto, deploy simples na Vercel |
| Tailwind + componentes no estilo shadcn/ui | Telas responsivas rápido. O registro do shadcn estava bloqueado no ambiente, então os poucos componentes (botão, campo, cartão) foram escritos à mão em src/components/ui |
| Supabase (Postgres + Auth + RLS) | Banco, login e regras de acesso prontos; plano grátis cobre o início |
| Vercel | Hospedagem com plano grátis e deploy a cada push |
| Server Actions + Zod | Gravações validadas no servidor, sem precisar de API separada |
| Dinheiro em centavos (inteiro) | Evita erro de arredondamento (R$ 0,10 + 0,20 ≠ 0,30 com decimal) |
| Unidades base: g, ml, un | Ingrediente comprado em kg/L é convertido; custo fica por g/ml/un |
| Pedido guarda "foto" do preço e do custo | Se o preço do pão subir amanhã, o lucro de ontem não muda |
| Canais de venda com taxa própria | iFood (ex.: 27%), balcão (0%), WhatsApp, maquininha. Prepara a integração iFood |
| Tudo pendurado em um "negócio" | Hoje 1 dono = 1 negócio; amanhã vira multiusuário sem refazer o banco |
| Fuso America/Sao_Paulo | Fechamento do "dia" bate com o dia do dono, não com UTC |
| Pagamentos (Mercado Pago/Asaas), e-mails (Resend), analytics | Ficam para a Fase 6, junto com a oferta |

### Estrutura de pastas
```
oraculo/
├─ PROJETO.md
├─ .env.example              # nomes das variáveis, sem valores
├─ supabase/
│  └─ migrations/            # SQL do banco + regras RLS, versionado
├─ src/
│  ├─ app/
│  │  ├─ (auth)/entrar, cadastro
│  │  ├─ (app)/
│  │  │  ├─ painel/          # dashboard
│  │  │  ├─ ingredientes/
│  │  │  ├─ produtos/        # ficha técnica + calculadora de preço
│  │  │  ├─ pedidos/
│  │  │  ├─ despesas/
│  │  │  ├─ configuracoes/   # Ajustes: nome, canais e taxas, apagar dados
│  │  │  └─ nova-senha/
│  │  └─ layout.tsx
│  ├─ components/ui/         # shadcn
│  ├─ components/            # componentes do app
│  ├─ lib/
│  │  ├─ supabase/           # clientes server/browser
│  │  ├─ calculos.ts         # custo, margem, lucro (testado)
│  │  └─ formato.ts          # moeda BRL, datas
│  └─ proxy.ts               # protege rotas logadas (Next 16 renomeou middleware para proxy)
└─ tests/                    # testes dos cálculos
```

### Modelo de dados
Todas as tabelas têm `id uuid`, `negocio_id` e `criado_em`. RLS: o usuário só vê linhas de negócios em que é dono.

- **negocios**: nome, dono_id (auth.users), fuso
- **canais**: nome (iFood, Balcão…), taxa_percentual, taxa_fixa_centavos, ativo
- **ingredientes**: nome, unidade_base (g | ml | un), preco_compra_centavos, quantidade_compra (na unidade base, ex.: 1000 g) → custo_por_unidade calculado
- **produtos**: nome, categoria, preco_venda_centavos, ativo
- **ficha_itens**: produto_id, ingrediente_id, quantidade (unidade base). Custo do produto = soma(quantidade × custo_por_unidade)
- **pedidos**: data_hora, canal_id, taxa_canal_centavos (calculada e gravada), desconto_centavos, total_centavos, observacao
- **pedido_itens**: pedido_id, produto_id (fica vazio se o produto for excluído), nome_produto (foto), quantidade, preco_unitario_centavos (foto), custo_unitario_centavos (foto)
- **despesas**: descricao, categoria, tipo (fixa | variavel), valor_centavos, data (variável: o dia; fixa: mês de início), fim (fixa: último mês que conta)

Contas do painel no período:
- Faturamento = soma(total dos pedidos)
- Custo dos produtos = soma(custo_unitario × quantidade)
- Taxas = soma(taxa_canal)
- Lucro bruto = faturamento − custo dos produtos − taxas
- Lucro líquido = lucro bruto − despesas do período (fixas rateadas por dia no filtro de dia/semana)
- Ranking = produtos por quantidade vendida (e por lucro)

### Ordem de construção (fatias verticais)
1. Projeto base + login/cadastro + criação automática do negócio e canais padrão
2. Ingredientes
3. Produtos com ficha técnica + calculadora de preço
4. Pedidos manuais
5. Despesas
6. Painel com filtros
7. Polimento mobile, dados de exemplo para demo

## Como rodar localmente
1. `npm install`
2. Docker ligado, depois `npx supabase start` (aplica as migrations)
3. Copie `.env.example` para `.env.local` com a URL e a chave publishable que o comando acima mostra
4. `npm run dev` e abra http://localhost:3000

## Ajustes anotados para depois
- Tela de Ajustes: botões Salvar/Esconder de cada canal poderiam ficar na mesma linha
- Exemplo gera só 30 dias de pedidos
- Confirmação de e-mail só pode ser testada no Supabase de produção

## Métricas de sucesso do lançamento
A definir na Fase 7.

## Registro de decisões
- 02/12/2026 — ICP e dor aprovados (Fase 1) — Jonas
- 02/12/2026 — Fase 2 adiada — Jonas fará quando for escalar publicidade
- 02/12/2026 — Escopo do MVP aprovado (Fase 3) — Jonas respondeu "Sim"
- 02/12/2026 — Arquitetura aprovada (Fase 4) — Jonas
- 02/12/2026 — Fatia 1 pronta: cadastro, login, sair, negócio e canais padrão criados no cadastro, RLS testada com 2 contas
- 02/12/2026 — Fatia 2 pronta: ingredientes (criar, editar, excluir), dono digita como compra (ex.: 2 kg por R$ 89,90) e vê o custo por kg, L ou unidade; nome repetido é bloqueado
- 02/12/2026 — Fatia 3 pronta: produto com ficha técnica e custo ao vivo; lucro e margem por canal para o preço digitado; preço sugerido por margem desejada (margem = % do preço que sobra após custo e taxa); margem < 10% em amarelo, prejuízo em vermelho; ingrediente usado em produto não pode ser excluído
- 02/12/2026 — Fatia 4 pronta: lançamento de pedido por toque (canal, produtos, quantidade, preço do item editável para cobrar diferente no iFood, desconto, outro dia/horário); preço, custo e taxa calculados e gravados no banco; lista do dia com faturamento e lucro bruto; excluir pedido; pedido antigo mantém o nome do produto mesmo se o produto for excluído
- 02/12/2026 — Fatia 5 pronta: despesas variáveis (com data) e fixas (valor mensal desde um mês de início, com "parar" que mantém até o mês atual); visão por mês com totais. Fixas entram no painel divididas por dia (num dia entra 1/30 do aluguel; no mês, o valor cheio). Mudar valor de uma fixa altera o passado: para reajuste, parar a antiga e criar nova
- 02/12/2026 — Fatia 6 pronta: painel com filtros dia/semana/mês/ano e navegação para trás; lucro líquido, faturamento, pedidos, ticket médio; conta passo a passo (faturamento − taxas − custo = lucro bruto − despesas = lucro líquido); gráfico de faturamento por dia/mês; ranking com lucro por produto (taxa e desconto divididos proporcionalmente entre os itens); vendas por canal; guia de 3 passos para conta nova. Somas feitas no banco (função painel). Período em andamento: fixas contam proporcionais até hoje (evita prejuízo falso no começo do mês)
- 02/12/2026 — Fatia 7 pronta: tela Ajustes (nome do negócio; canais com taxa % e taxa fixa por pedido, criar e esconder; mudar taxa não altera pedidos antigos); recuperar senha por e-mail; botão de dados de exemplo (hamburgueria com 30 dias) e "começar do zero" (digitar APAGAR); menu marca a página atual
- 02/12/2026 — No ar: Supabase 'oraculo' (zhdonqufuvnpmhcmrurs, sa-east-1, grátis), banco instalado; Vercel produção em oraculo-jonas-santos.vercel.app, funções em gru1; Auth Site URL e redirect configurados. Jonas aprovou publicar
- 02/12/2026 — Melhorias publicadas (Jonas aprovou): modo noturno (chave no topo); painel com gráficos redondos em % (custo, taxas, entrega, despesas, lucro; despesas por categoria; vendas por canal); campo custo de entrega no pedido; Compras em Ingredientes (custo = última compra, histórico, ▲▼ %, compras não são despesa); Agenda (registro do dia e planos com feito)
- 03/12/2026: nomes novos (Meus insumos, Planejamentos) e instrução "Como usar esta aba" em cada tela. Custo prático, escolhido por Jonas ("Insumos + atalhos práticos"): (1) custo rápido digitado no produto, usado só quando a ficha está vazia; (2) criar insumo sem sair da ficha; (3) receitas base (molho, massa) em /insumos/preparos: é um insumo com eh_preparo, preço = custo do lote, quantidade = rendimento, recalculado por trigger quando um insumo dela muda de preço. Receita dentro de receita não é permitida (simplicidade).
