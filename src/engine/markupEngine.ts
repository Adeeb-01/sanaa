import type { Counts, FareFamily, Pricing } from "../types/flight";
import { sum } from "./catalog";
export const round = (n: number) => Math.round(n * 1000) / 1000;
export function priceFare(
  net: number,
  airline: string,
  dest: string,
  weight: number,
  counts: Counts,
  p: Pricing,
): FareFamily {
  const rule = p.rules
    .filter(
      (r) =>
        r.active &&
        (!r.airline || r.airline === airline) &&
        (!r.dest || r.dest === dest) &&
        (r.weight < 0 || r.weight === weight),
    )
    .sort((a, b) => specificity(b) - specificity(a))[0];
  const parts = counts.map((count, i) => {
    const base = round(net * [1, 0.75, 0.1][i]);
    const pct = (base * p.values[i]) / 100;
    const margin =
      rule?.value ??
      (p.mode === 0
        ? p.values[i]
        : p.mode === 1
          ? pct
          : Math.min(p.max, Math.max(p.min, pct)));
    return round(count * round(base + margin));
  }) as Counts;
  return { weight, total: round(sum(parts)), parts };
}
function specificity(r: Pricing["rules"][number]) {
  return Number(!!r.airline) + Number(!!r.dest) + Number(r.weight >= 0);
}
