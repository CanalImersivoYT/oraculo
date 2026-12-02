// Datas no relógio do negócio (America/Sao_Paulo por padrão), não em UTC.

/** "2026-12-02" para o dia de hoje no fuso. */
export function hojeNoFuso(fuso: string, agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}

/** "-03:00" para o fuso naquela data. */
export function deslocamento(fuso: string, data: Date) {
  const parte = new Intl.DateTimeFormat("en-US", { timeZone: fuso, timeZoneName: "longOffset" })
    .formatToParts(data)
    .find((p) => p.type === "timeZoneName")?.value;
  const m = parte?.match(/GMT([+-]\d{2}:\d{2})/);
  return m ? m[1] : "+00:00";
}

/** Início (inclusivo) e fim (exclusivo) de um dia local, em ISO com deslocamento. */
export function intervaloDoDia(dia: string, fuso: string) {
  const meioDia = new Date(`${dia}T12:00:00Z`);
  const off = deslocamento(fuso, meioDia);
  const inicio = new Date(`${dia}T00:00:00${off}`);
  const fim = new Date(inicio.getTime() + 24 * 60 * 60 * 1000);
  return { inicio: inicio.toISOString(), fim: fim.toISOString() };
}

export function somarDias(dia: string, n: number) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function diaValido(texto: unknown): texto is string {
  return typeof texto === "string" && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));
}

export function formatarHora(iso: string, fuso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function formatarDiaLongo(dia: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(
    new Date(`${dia}T12:00:00Z`),
  );
}
