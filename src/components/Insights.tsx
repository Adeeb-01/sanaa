import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useApp } from "../store/platformStore";
import { city } from "../engine/catalog";
import { round } from "../engine/markupEngine";

export function Insights({ nets }: { nets: Record<string, number> }) {
  const { t, d, en } = useApp();
  const destinations: Record<string, number> = {},
    weights: Record<string, number> = {},
    profit: Record<string, number> = {};
  for (const s of d.searches) {
    const dest = city(s.to, t),
      w = s.weight ? s.weight + t(" كغ", " kg") : t("الكل", "Any");
    destinations[dest] = (destinations[dest] || 0) + 1;
    weights[w] = (weights[w] || 0) + 1;
  }
  for (const b of d.bookings)
    if (b.status === 3 && nets[b.ref] !== undefined) {
      const name = city(b.query.legs[0].to, t);
      profit[name] = round((profit[name] || 0) + b.fare.total - nets[b.ref]);
    }
  return (
    <div className="charts">
      {[destinations, weights, profit].map((values, i) => {
        const rows = Object.entries(values)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([label, value]) => ({ label, value }));
        const title = [
          t("أكثر الوجهات بحثاً", "Top destinations"),
          t("وزن الأمتعة", "Baggage preferences"),
          t("صافي ربح التذاكر", "Ticket margin"),
        ][i];
        return (
          <section className="panel" key={title}>
            <h3>{title}</h3>
            <small>
              {i === 2
                ? t("حسب الوجهة · د.ك", "By destination · KWD")
                : t("عدد عمليات البحث", "Search count")}
            </small>
            {rows.length ? (
              <div className="chart" dir="ltr">
                <ResponsiveContainer width="100%" height={172} minWidth={0}>
                  <BarChart
                    data={rows}
                    layout="vertical"
                    margin={{
                      left: 0,
                      right: 0,
                      top: 8,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="#e2e8f0"
                      strokeDasharray="3 4"
                    />
                    <XAxis
                      type="number"
                      hide
                      reversed={!en}
                      domain={[0, "dataMax"]}
                    />
                    <YAxis
                      type="category"
                      orientation={en ? "left" : "right"}
                      dataKey="label"
                      tickFormatter={(label) => {
                        const n = rows.find(
                          (item) => item.label === label,
                        )?.value;
                        return en
                          ? label + " · " + n
                          : "\u202B" + label + " · " + n + "\u202C";
                      }}
                      axisLine={false}
                      tickLine={false}
                      width={104}
                      interval={0}
                      tick={{ fontSize: 12, fill: "#475569" }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f5f7fa" }}
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid #e2e8f0",
                      }}
                    />
                    <Bar
                      name={i === 2 ? "KWD" : t("بحث", "Searches")}
                      dataKey="value"
                      barSize={12}
                      radius={4}
                      isAnimationActive={false}
                      fill={["#1d3c96", "#5978ac", "#157156"][i]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="empty">{t("لا توجد بيانات", "No data")}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
