import { describe, expect, it } from "vitest";
import { hojeNoFuso, intervaloDoDia, somarDias } from "@/lib/datas";

const SP = "America/Sao_Paulo";

describe("datas no fuso do negócio", () => {
  it("23h30 em SP ainda é o mesmo dia, mesmo já sendo amanhã em UTC", () => {
    expect(hojeNoFuso(SP, new Date("2026-12-03T02:30:00Z"))).toBe("2026-12-02");
  });
  it("o dia 02/12 em SP vai das 03:00 UTC até 03:00 UTC do dia seguinte", () => {
    expect(intervaloDoDia("2026-12-02", SP)).toEqual({
      inicio: "2026-12-02T03:00:00.000Z",
      fim: "2026-12-03T03:00:00.000Z",
    });
  });
  it("soma dias atravessando o mês", () => {
    expect(somarDias("2026-11-30", 1)).toBe("2026-12-01");
    expect(somarDias("2026-12-01", -1)).toBe("2026-11-30");
  });
});
