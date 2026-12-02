const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numero = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });

export function formatarMoeda(centavos: number) {
  return moeda.format(centavos / 100 || 0); // "|| 0" evita "-R$ 0,00"
}

/** Para valores pequenos (custo por grama), mostra mais casas. */
export function formatarMoedaPrecisa(centavos: number) {
  const reais = centavos / 100;
  if (Math.abs(reais) >= 0.1 || reais === 0) return moeda.format(reais);
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 4 }).format(reais);
}

export function formatarNumero(n: number) {
  return numero.format(n);
}

/** Centavos para o texto do campo ("1250" -> "12,50"). */
export function centavosParaCampo(centavos: number) {
  return (centavos / 100).toFixed(2).replace(".", ",");
}
