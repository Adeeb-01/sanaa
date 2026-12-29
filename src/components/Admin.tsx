import { Audit } from "./Tables";
import { Choice } from "./Controls";
import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { useApp } from "../store/platformStore";
import {
  airlines,
  carrier,
  city,
  cities,
  deals,
  names,
  money,
} from "../engine/catalog";
import { priceFare } from "../engine/markupEngine";
import { Switch } from "./ui";
import type { Config, MarkupRule, Pricing } from "../types/flight";
function Amount({
  label,
  v,
  set,
  min = 0,
}: {
  label: string;
  v: number;
  set: (v: number) => void;
  min?: number;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        dir="ltr"
        min={min}
        max="99999"
        step="any"
        key={v === undefined ? "missing" : "ok"}
        defaultValue={v}
        onBlur={(e) => (e.target.value = String(v))}
        onChange={(e) => {
          if (e.target.value && e.target.validity.valid) set(+e.target.value);
        }}
      />
    </label>
  );
}
export function Admin() {
  const { t, d, admin, update, en } = useApp();
  if (admin === "pricing") return <PricingPage />;
  if (admin === "rates")
    return (
      <section className="panel stack">
        <h3>{t("القيمة مقابل دينار كويتي واحد", "Rates per 1 KWD")}</h3>
        <div className="formgrid">
          {Object.entries(d.rates)
            .slice(1)
            .map(([id, v]) => (
              <Amount
                key={id}
                min={0.001}
                v={v}
                label={id}
                set={(n) =>
                  update(
                    { rates: { ...d.rates, [id]: n } },
                    "تغيير سعر " + id + " • " + n,
                    "Exchange rate " + id + " • " + n,
                  )
                }
              />
            ))}
        </div>
        <p className="hint">
          {t(
            "تُحدّث أسعار العرض فوراً. تحتفظ الطلبات المسجّلة بقيمتها الأصلية.",
            "New quotes update immediately. Existing orders keep their original price.",
          )}
        </p>
      </section>
    );
  if (admin === "settings")
    return (
      <>
        <section className="panel stack">
          {(Object.keys(d.settings) as (keyof Config)[]).map((key, i) => {
            const label = [
              t("إظهار السعر الصافي للموظفين", "Show net fare to staff"),
              t("إلزام العميل برفع صورة الجواز", "Require passport uploads"),
              t("التوزيع التلقائي للطلبات", "Auto-assign requests"),
            ][i];
            return (
              <Switch
                key={key}
                value={d.settings[key]}
                set={(v) =>
                  update(
                    { settings: { ...d.settings, [key]: v } },
                    label + " • " + (v ? "ON" : "OFF"),
                    key + " • " + v,
                  )
                }
              >
                {label}
              </Switch>
            );
          })}
        </section>
        <Audit />
      </>
    );
  return (
    <>
      <div className="panel stack">
        <h3>{t("ظهور عروض الصفحة الرئيسية", "Homepage visibility")}</h3>
        {deals.map((id) => (
          <div key={id} className="between">
            <Switch
              value={d.deals.includes(id)}
              set={(v) =>
                update(
                  {
                    deals: v
                      ? [...d.deals, id]
                      : d.deals.filter((x) => x !== id),
                  },
                  "عرض " + id + " • " + v,
                  "Promotion " + id + " • " + v,
                )
              }
            >
              {city(id, t)}
            </Switch>
            <img
              src={"/" + id + ".jpg"}
              width={80}
              height={48}
              loading="lazy"
              className="rounded-lg h-12 object-cover"
              alt=""
            />
          </div>
        ))}
      </div>
      <div className="panel stack">
        <h3>Supplier Adapter Layer</h3>
        {["Sana Demo", "Amadeus", "Duffel", "B2B"].map((n, i) => (
          <div key={n} className="between">
            <b>{n}</b>
            <span className={"badge " + (!i ? "status3" : "")}>
              {i
                ? t("بانتظار الربط", "Pending integration")
                : "Connected — Demo Mode"}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
function PricingPage() {
  const { t, d, update } = useApp(),
    p = d.pricing;
  const [net, N] = useState(50),
    [age, G] = useState(0);
  const [r, R] = useState<MarkupRule>({
    id: "",
    airline: "KU",
    dest: "DXB",
    weight: 30,
    value: 8,
    active: true,
  });
  function describe(v: Partial<Pricing>, en: boolean) {
    if (v.rules)
      return (
        (en ? "Active overrides" : "الاستثناءات المفعّلة") +
        " · " +
        v.rules
          .filter((r) => r.active)
          .map((r) =>
            [
              r.airline || "*",
              r.dest || "*",
              r.weight < 0 ? "*" : r.weight + "kg",
              r.value + " KWD",
            ].join(" / "),
          )
          .join("، ")
      );
    const values = v.values || p.values,
      mode = v.mode ?? p.mode;
    const labels = en ? ["Adult", "Child", "Infant"] : ["بالغ", "طفل", "رضيع"];
    return (
      values
        .map((n, i) => labels[i] + " " + n + (mode ? "%" : " KWD"))
        .join(" · ") +
      (mode === 2
        ? " (" + (v.min ?? p.min) + " – " + (v.max ?? p.max) + " KWD)"
        : "")
    );
  }
  const patch = (v: Partial<Pricing>) =>
    update({ pricing: { ...p, ...v } }, describe(v, false), describe(v, true));
  const total = priceFare(
    net,
    r.airline,
    r.dest,
    r.weight,
    [age === 0 ? 1 : 0, age === 1 ? 1 : 0, age === 2 ? 1 : 0],
    p,
  ).total;
  const kwd = (n: number) => money(n, "KWD", 1, t);
  const base = net * [1, 0.75, 0.1][age];
  return (
    <>
      <section className="panel stack">
        <div className="between">
          <h3>{t("القاعدة الافتراضية العامة", "Default markup")}</h3>
          <span className="badge status3">{t("حفظ تلقائي", "Auto-save")}</span>
        </div>
        <div className="chips">
          {[
            t("مبلغ ثابت", "Fixed KWD"),
            t("نسبة مئوية", "Percent"),
            t("نسبة بحد أدنى وأقصى", "Capped percentage"),
          ].map((s, i) => (
            <button
              key={i}
              className={p.mode === i ? "active" : ""}
              onClick={() => patch({ mode: i })}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="formgrid">
          {names(t).map((s, i) => (
            <Amount
              key={i}
              v={p.values[i]}
              label={s + (p.mode ? " %" : " KWD")}
              set={(v) => {
                const values = structuredClone(p.values);
                values[i] = v;
                patch({ values });
              }}
            />
          ))}
          {p.mode === 2 && (
            <>
              <Amount
                label={t("الحد الأدنى", "Minimum")}
                v={p.min}
                set={(min) => patch({ min, max: Math.max(p.max, min) })}
              />
              <Amount
                label={t("الحد الأعلى", "Maximum")}
                min={p.min}
                v={p.max}
                set={(max) => patch({ max })}
              />
            </>
          )}
        </div>
      </section>
      <section className="panel stack">
        <h3>{t("محاكي الربح المباشر", "Live margin simulation")}</h3>
        <div className="formgrid">
          <Amount
            v={net}
            label={t("صافي البالغ الافتراضي KWD", "Example adult net KWD")}
            set={N}
          />
          <label>
            {t("الفئة", "Traveller")}
            <Choice
              label={t("الفئة", "Traveller")}
              value={age}
              options={names(t)}
              change={(v) => G(+v)}
            />
          </label>
        </div>
        <div className="equation">
          {[
            t("السعر الصافي", "Net fare"),
            t("الهامش التلقائي", "Margin"),
            t("سعر العرض", "Customer price"),
          ].map((title, i) => (
            <div key={i}>
              <small>{title}</small>
              <strong>{kwd([base, total - base, total][i])}</strong>
            </div>
          ))}
        </div>
        <small>
          {t(
            "يستخدم المحاكي الشركة والوجهة والوزن المحددة أدناه.",
            "Uses the airline, destination and baggage selected below.",
          )}
        </small>
      </section>
      <div className="panel stack">
        <h3>
          {t(
            "استثناءات التسعير • مبلغ ثابت لكل مسافر",
            "Overrides • fixed per passenger",
          )}
        </h3>
        <small>
          {t(
            "تسبق القاعدة الأكثر تحديداً غيرها، ثم الأحدث عند التعادل.",
            "Most specific rule wins, then most recently added.",
          )}
        </small>
        <div className="formgrid">
          <label>
            {t("الناقل", "Airline")}
            <Choice
              label={t("الناقل", "Airline")}
              value={r.airline}
              options={Object.keys(airlines)
                .map((id): [string, string] => [id, carrier(id, t)])
                .concat([["", t("الكل", "Any")]])}
              change={(airline) => R({ ...r, airline })}
            />
          </label>
          <label>
            {t("الوجهة", "Destination")}
            <Choice
              label={t("الوجهة", "Destination")}
              value={r.dest}
              options={Object.keys(cities)
                .map((id): [string, string] => [id, city(id, t)])
                .concat([["", t("الكل", "Any")]])}
              change={(dest) => R({ ...r, dest })}
            />
          </label>
          <label>
            {t("وزن الشحن", "Checked bags")}
            <Choice
              label={t("وزن الشحن", "Checked bags")}
              value={r.weight}
              options={[-1, 0, 20, 30].map((w) => [
                String(w),
                w < 0 ? t("الكل", "Any") : w + t(" كغ", " kg"),
              ])}
              change={(v) => R({ ...r, weight: +v })}
            />
          </label>
          <Amount
            v={r.value}
            set={(value) => R({ ...r, value })}
            label={t("الهامش KWD", "Markup KWD")}
          />
        </div>
        <button
          className="outline"
          disabled={!r.airline && !r.dest && r.weight < 0}
          onClick={() =>
            patch({ rules: [{ ...r, id: crypto.randomUUID() }, ...p.rules] })
          }
        >
          <Plus size={16} />
          {t("إضافة استثناء", "Add override")}
        </button>
        {p.rules.map((x) => (
          <div className="between audit" key={x.id}>
            <Switch
              value={x.active}
              set={(active) =>
                patch({
                  rules: p.rules.map((item) =>
                    item.id === x.id ? { ...item, active } : item,
                  ),
                })
              }
            >
              <bdi>
                {x.airline || "*"} / {x.dest || "*"} /{" "}
                {x.weight < 0 ? "*" : x.weight + " kg"}
              </bdi>
            </Switch>
            <strong>{kwd(x.value)}</strong>
            <button
              aria-label="Delete rule"
              onClick={() =>
                patch({ rules: p.rules.filter((i) => i.id !== x.id) })
              }
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
