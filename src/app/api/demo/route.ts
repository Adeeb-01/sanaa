import { search } from "../../../adapters/mockFlightAdapter";
import { initialData, seed } from "../../../store/seed";
import { round } from "../../../engine/markupEngine";
import { queryFor, deals, sum } from "../../../engine/catalog";
import type { Query, Pricing } from "../../../types/flight";
// Demo only. A real integration must authenticate staff and read rules and bookings server-side.
export async function POST(request: Request) {
  try {
    const {
      action,
      q,
      p,
      orders,
    }: {
      action: string;
      q: Query;
      p: Pricing;
      orders: { query: Query; id: string; weight: number }[];
    } = await request.json();
    if (action === "seed") return Response.json(seed());
    if (action === "deals")
      return Response.json(
        Object.fromEntries(
          deals.map((id) => {
            const bag = ["DXB", "IST"].includes(id);
            const totals = search(queryFor(id), p)
              .filter((r) => !bag || !r.offer.stops)
              .map((r) => r.offer.fares[bag ? 1 : 0]?.total)
              .filter(Boolean);
            return [id, Math.min(...totals)];
          }),
        ),
      );
    if (action === "finance")
      return Response.json(
        orders.map((o) => {
          const row = search(o.query, initialData.pricing).find(
            (r) => r.offer.id === o.id,
          )!;
          const base = row.nets[[0, 20, 30].indexOf(o.weight)];
          return round(
            sum(
              o.query.counts.map((n, i) => n * round(base * [1, 0.75, 0.1][i])),
            ),
          );
        }),
      );
    const days = Array.from({ length: 7 }, (_, i) =>
      search(q, p, i - 3).map((r) => r.offer),
    );
    return Response.json(days);
  } catch {
    return Response.json({ error: "Invalid demo request" }, { status: 400 });
  }
}
