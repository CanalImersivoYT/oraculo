import type { UnidadeCompra } from "@/lib/calculos";

// Pontos de partida para a conta nova. Preços médios de referência (dez/2026), para o dono trocar pelos dele.
export type InsumoModelo = { nome: string; quantidade: number; unidade: UnidadeCompra; preco: number };
export type ItemModelo = { insumo: string; quantidade: number }; // quantidade na unidade base (g, ml, un)
export type Modelo = { id: string; rotulo: string; emoji: string; insumos: InsumoModelo[]; produto: { nome: string; preco: number; itens: ItemModelo[] } };

export const MODELOS: Modelo[] = [
  {
    id: "hamburgueria",
    rotulo: "Hamburgueria",
    emoji: "🍔",
    insumos: [
      { nome: "Pão de hambúrguer", quantidade: 6, unidade: "un", preco: 9.9 },
      { nome: "Carne moída (blend)", quantidade: 1, unidade: "kg", preco: 45 },
      { nome: "Queijo mussarela fatiado", quantidade: 1, unidade: "kg", preco: 45 },
      { nome: "Bacon", quantidade: 1, unidade: "kg", preco: 45 },
      { nome: "Maionese", quantidade: 1, unidade: "kg", preco: 20 },
      { nome: "Alface", quantidade: 1, unidade: "un", preco: 4 },
      { nome: "Tomate", quantidade: 1, unidade: "kg", preco: 8 },
      { nome: "Embalagem de lanche", quantidade: 100, unidade: "un", preco: 60 },
      { nome: "Batata palito congelada", quantidade: 2, unidade: "kg", preco: 30 },
    ],
    produto: {
      nome: "X-Burger",
      preco: 25,
      itens: [
        { insumo: "Pão de hambúrguer", quantidade: 1 },
        { insumo: "Carne moída (blend)", quantidade: 120 },
        { insumo: "Queijo mussarela fatiado", quantidade: 30 },
        { insumo: "Maionese", quantidade: 20 },
        { insumo: "Embalagem de lanche", quantidade: 1 },
      ],
    },
  },
  {
    id: "pizzaria",
    rotulo: "Pizzaria",
    emoji: "🍕",
    insumos: [
      { nome: "Farinha de trigo", quantidade: 5, unidade: "kg", preco: 25 },
      { nome: "Mussarela", quantidade: 1, unidade: "kg", preco: 45 },
      { nome: "Polpa de tomate", quantidade: 1, unidade: "kg", preco: 10 },
      { nome: "Calabresa", quantidade: 1, unidade: "kg", preco: 30 },
      { nome: "Azeitona", quantidade: 500, unidade: "g", preco: 20 },
      { nome: "Orégano", quantidade: 100, unidade: "g", preco: 6 },
      { nome: "Caixa de pizza", quantidade: 50, unidade: "un", preco: 75 },
    ],
    produto: {
      nome: "Pizza de mussarela (grande)",
      preco: 50,
      itens: [
        { insumo: "Farinha de trigo", quantidade: 300 },
        { insumo: "Mussarela", quantidade: 300 },
        { insumo: "Polpa de tomate", quantidade: 150 },
        { insumo: "Orégano", quantidade: 2 },
        { insumo: "Caixa de pizza", quantidade: 1 },
      ],
    },
  },
  {
    id: "lanchonete",
    rotulo: "Lanchonete",
    emoji: "🥪",
    insumos: [
      { nome: "Pão francês", quantidade: 10, unidade: "un", preco: 8 },
      { nome: "Presunto", quantidade: 1, unidade: "kg", preco: 35 },
      { nome: "Queijo mussarela", quantidade: 1, unidade: "kg", preco: 45 },
      { nome: "Manteiga", quantidade: 500, unidade: "g", preco: 25 },
      { nome: "Ovo", quantidade: 30, unidade: "un", preco: 22 },
      { nome: "Café em pó", quantidade: 500, unidade: "g", preco: 30 },
      { nome: "Leite", quantidade: 1, unidade: "L", preco: 6 },
      { nome: "Embalagem", quantidade: 100, unidade: "un", preco: 30 },
    ],
    produto: {
      nome: "Misto quente",
      preco: 12,
      itens: [
        { insumo: "Pão francês", quantidade: 1 },
        { insumo: "Presunto", quantidade: 40 },
        { insumo: "Queijo mussarela", quantidade: 40 },
        { insumo: "Manteiga", quantidade: 10 },
        { insumo: "Embalagem", quantidade: 1 },
      ],
    },
  },
  {
    id: "marmitaria",
    rotulo: "Marmitaria ou restaurante",
    emoji: "🍱",
    insumos: [
      { nome: "Arroz", quantidade: 5, unidade: "kg", preco: 30 },
      { nome: "Feijão", quantidade: 1, unidade: "kg", preco: 9 },
      { nome: "Peito de frango", quantidade: 1, unidade: "kg", preco: 22 },
      { nome: "Carne bovina", quantidade: 1, unidade: "kg", preco: 40 },
      { nome: "Salada (mix)", quantidade: 1, unidade: "kg", preco: 15 },
      { nome: "Óleo", quantidade: 900, unidade: "ml", preco: 9 },
      { nome: "Embalagem de marmita", quantidade: 100, unidade: "un", preco: 45 },
    ],
    produto: {
      nome: "Marmita de frango",
      preco: 22,
      itens: [
        { insumo: "Arroz", quantidade: 150 },
        { insumo: "Feijão", quantidade: 80 },
        { insumo: "Peito de frango", quantidade: 150 },
        { insumo: "Salada (mix)", quantidade: 50 },
        { insumo: "Óleo", quantidade: 10 },
        { insumo: "Embalagem de marmita", quantidade: 1 },
      ],
    },
  },
];
