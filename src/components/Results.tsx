import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Slider } from "radix-ui";
import useEmblaCarousel from "embla-carousel-react";
import { useMobile } from "./Controls";
import { Briefcase, Check, X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  SlidersHorizontal,
  PenLine,
  ChevronDown,
  ChevronUp,
  Plane,
  Clock3,
  ArrowLeftRight,
  Luggage,
} from "lucide-react";
import { useApp } from "../store/platformStore";
import {
  dateText,
  duration,
  shift,
  city,
  carrier,
  today,
  weights,
  families,
  cabins,
  sum,
} from "../engine/catalog";
import type { UnifiedFlightOffer } from "../types/flight";
import { Overlay, Airline, Bag, Path } from "./ui";
import { Search } from "./Search";
type Option = { o: UnifiedFlightOffer; idx: number; total: number };
const periods = (hour: number) => Math.floor(hour / 6);
function sorted(items: Option[], i: number) {
  return [...items].sort((a, b) => {
    const time = a.o.minutes - b.o.minutes,
      cost = a.total - b.total;
    return i === 1
      ? cost || time
      : i === 2
        ? time || cost
        : cost + time * 0.12 + (a.o.stops - b.o.stops) * 10;
  });
}
export function Results() {
  const { d, t, find, q, days, loading, error, update, revision } = useApp();
  const [edit, setEdit] = useState(false),
    [filter, setFilter] = useState(false);
  const a = q.legs[0];
  return (
    <main className="wrap content">
      <div className="between panel summary">
        <div>
          <h2>
            {city(a.from, t)}{" "}
            {q.trip === 0 ? (
              <ArrowLeftRight size={20} className="inline" />
            ) : (
              <Plane size={19} className="inline" />
            )}{" "}
            {city(a.to, t)} {q.trip === 2 ? " +" + (q.legs.length - 1) : ""}
          </h2>
          <small>
            {dateText(a.date, t)}{" "}
            {q.trip !== 1 ? " – " + dateText(q.legs.at(-1)!.date, t) : ""} •{" "}
            {sum(q.counts)}{" "}
            {t("مسافر", sum(q.counts) === 1 ? "traveller" : "travellers")} •{" "}
            {cabins(t)[q.cabin]}
          </small>
        </div>
        <button className="outline" onClick={() => setEdit(!edit)}>
          <PenLine size={16} />
          {t("تعديل البحث", "Edit search")}
        </button>
      </div>
      {edit && <Search close={() => setEdit(false)} />}
      {error ? (
        <button className="outline" onClick={() => find(q)}>
          {t("تعذّر البحث • حاول مجدداً", "Search failed • retry")}
        </button>
      ) : loading || !days.length ? (
        <div className="stack">
          <strong>
            {t(
              "جارٍ مقارنة خيارات الطيران وفئات الأوزان…",
              "Comparing flights and baggage options…",
            )}
          </strong>
          <div className="progress" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      ) : (
        <Listing
          key={revision}
          filter={filter}
          setFilter={setFilter}
          logWeight={(weight) =>
            update({
              searches: d.searches.map((s, i) =>
                i === d.searches.length - 1 ? { ...s, weight } : s,
              ),
            })
          }
        />
      )}
    </main>
  );
}
function Listing({
  filter,
  setFilter,
  logWeight,
}: {
  filter: boolean;
  setFilter: (b: boolean) => void;
  logWeight: (w: number) => void;
}) {
  const { t, days, price, q, find, currency, en } = useApp();
  const [weight, w] = useState(
      q.weight === 30 ? 3 : q.weight === 7 ? 1 : q.bags ? 2 : 0,
    ),
    [sort, order] = useState(1),
    [max, cap] = useState(Infinity),
    [stops, setStops] = useState<number[]>(q.direct ? [0] : []),
    [air, A] = useState<string[]>([]),
    [time, H] = useState<number[]>([]);
  const [dateRef, slider] = useEmblaCarousel({
    direction: en ? "ltr" : "rtl",
    align: "center",
    startIndex: 3,
    containScroll: "keepSnaps",
  });
  const [expanded, expand] = useState(""),
    [detail, show] = useState<UnifiedFlightOffer | null>(null);
  function options(offers: UnifiedFlightOffer[]): Option[] {
    const idx = Math.max(0, weight - 1);
    return offers
      .filter((o) => o.fares[idx])
      .map((o) => ({ o, idx, total: o.fares[idx].total }));
  }
  const all = options(days[3]),
    ceiling = Math.ceil(Math.max(1, ...all.map((x) => x.total)));
  const keep = ({ o, total }: Option) =>
    total <= max &&
    (!stops.length || stops.includes(o.stops)) &&
    (!air.length || air.includes(o.airline)) &&
    (!time.length || time.includes(periods(+o.legs[0][0].depart.slice(0, 2))));
  const matches = all.filter(keep),
    items = sorted(matches, sort);
  function change(i: number) {
    w(i);
    cap(Infinity);
    logWeight([0, 7, 20, 30][i]);
    expand("");
  }
  const reset = () => {
    change(0);
    setStops([]);
    A([]);
    H([]);
  };
  function check<T>(
    v: T,
    arr: T[],
    set: (vs: T[]) => void,
    label: string,
    extra?: string,
  ) {
    return (
      <label key={String(v)} className="row check">
        <input
          type="checkbox"
          checked={arr.includes(v)}
          onChange={() =>
            set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
          }
        />
        {label}
        <small>{extra}</small>
      </label>
    );
  }
  const filters = (
    <div className="filters stack">
      <div className="between">
        <h3>{t("تصفية النتائج", "Filters")}</h3>
        <button className="link" onClick={reset}>
          {t("إعادة ضبط", "Reset")}
        </button>
      </div>
      <section>
        <strong className="row">
          <Luggage size={17} />
          {t("الوزن المشمول", "Included baggage")}
        </strong>
        <div className="chips">
          {weights(t).map((v, i) => (
            <button
              key={i}
              onClick={() => change(i)}
              className={weight === i ? "active" : ""}
            >
              {v}
            </button>
          ))}
        </div>
      </section>
      <section>
        <div className="between">
          <strong>{t("حتى", "Up to")}</strong>
          <b>{price(Math.min(ceiling, max))}</b>
        </div>
        <Slider.Root
          className="slider"
          dir={en ? "ltr" : "rtl"}
          min={0}
          step={0.1}
          max={ceiling}
          value={[Math.min(ceiling, max)]}
          onValueChange={([v]) => cap(v >= ceiling ? Infinity : v)}
        >
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumb
            aria-label={t("سقف السعر", "Maximum fare") + " " + currency}
            aria-valuetext={price(Math.min(ceiling, max))}
          />
        </Slider.Root>
      </section>
      <section>
        <strong>{t("عدد التوقفات", "Stops")}</strong>
        {[
          t("مباشر", "Nonstop"),
          t("توقف واحد", "1 stop"),
          t("توقفان فأكثر", "2+ stops"),
        ].map((s, i) => check(i, stops, setStops, s))}
      </section>
      <section>
        <strong>{t("شركات الطيران", "Airlines")}</strong>
        {[...new Set(all.map((v) => v.o.airline))].map((id) =>
          check(
            id,
            air,
            A,
            carrier(id, t),
            price(
              Math.min(
                ...all.filter((v) => v.o.airline === id).map((v) => v.total),
              ),
            ),
          ),
        )}
      </section>
      <section>
        <strong>{t("وقت الإقلاع", "Departure")}</strong>
        {[
          t("فجراً", "Early"),
          t("صباحاً", "Morning"),
          t("ظهراً", "Afternoon"),
          t("مساءً", "Evening"),
        ].map((s, i) =>
          check(i, time, H, s, ["00 – 06", "06 – 12", "12 – 18", "18 – 24"][i]),
        )}
      </section>
    </div>
  );
  return (
    <>
      <div className="datebar panel">
        <button
          className="icon"
          aria-label={t("السابق", "Previous")}
          onClick={() => slider?.scrollPrev()}
        >
          {en ? <ChevronLeft /> : <ChevronRight />}
        </button>
        <div className="date-window" ref={dateRef}>
          <div className="days">
            {days.map((os, i) => {
              const date = shift(q.legs[0].date, i - 3),
                min = Math.min(
                  ...options(os)
                    .filter(keep)
                    .map((r) => r.total),
                );
              return (
                <button
                  key={date}
                  disabled={date < today()}
                  className={i === 3 ? "active" : ""}
                  onClick={() =>
                    find({
                      ...q,
                      weight: [0, 7, 20, 30][weight],
                      bags: weight >= 2,
                      direct: stops.length === 1 && stops[0] === 0,
                      legs: q.legs.map((l) => ({
                        ...l,
                        date: shift(l.date, i - 3),
                      })),
                    })
                  }
                >
                  <small>{dateText(date, t, true)}</small>
                  <b>{isFinite(min) ? price(min) : "—"}</b>
                </button>
              );
            })}
          </div>
        </div>
        <button
          className="icon"
          aria-label={t("التالي", "Next")}
          onClick={() => slider?.scrollNext()}
        >
          {en ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>
      <div className="columns">
        <aside className="panel desktopFilters">{filters}</aside>
        <div className="stack">
          <div className="between filterbar">
            <strong>
              {items.length}{" "}
              {t(
                "رحلات • إجمالي جميع المسافرين",
                "flights • total for all travellers",
              )}
            </strong>
            <button
              className="primary mobileFilter"
              onClick={() => setFilter(true)}
            >
              <SlidersHorizontal size={17} />
              {t("تصفية", "Filters")}
            </button>
          </div>
          <div className="sort">
            {[
              t("الأفضل", "Best"),
              t("الأرخص", "Cheapest"),
              t("الأسرع", "Fastest"),
            ].map((label, i) => {
              const first = sorted(matches, i)[0];
              return (
                <button
                  className={"panel " + (sort === i ? "active" : "")}
                  key={i}
                  onClick={() => order(i)}
                >
                  <strong>{label}</strong>
                  {first && (
                    <div>
                      {price(first.total)}{" "}
                      <small>{duration(first.o.minutes, t)}</small>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          {!items.length && (
            <div className="panel stack">
              <h3>
                {t(
                  "لا توجد رحلات تطابق الفلاتر",
                  "No flights match these filters",
                )}
              </h3>
              <button className="outline" onClick={reset}>
                {t("عرض كل الرحلات", "Show all flights")}
              </button>
            </div>
          )}
          {items.map((item) => (
            <Flight
              key={item.o.id}
              item={item}
              open={expanded === item.o.id}
              toggle={() => expand(expanded === item.o.id ? "" : item.o.id)}
              details={() => show(item.o)}
            />
          ))}
        </div>
      </div>
      {filter && (
        <Overlay
          close={() => setFilter(false)}
          title={t("خيارات البحث", "Search options")}
          drawer
        >
          {filters}
          <button className="primary apply" onClick={() => setFilter(false)}>
            {t("عرض النتائج", "Show results")} ({items.length})
          </button>
        </Overlay>
      )}
      {detail && (
        <Overlay
          close={() => show(null)}
          drawer
          title={t("تفاصيل الرحلة والشروط", "Flight details & terms")}
        >
          <Itinerary o={detail} />
        </Overlay>
      )}
    </>
  );
}
function Flight({
  item,
  open,
  toggle,
  details,
}: {
  item: Option;
  open: boolean;
  toggle: () => void;
  details: () => void;
}) {
  const { t, price, q, select, go } = useApp(),
    { o, total, idx } = item;
  const mobile = useMobile();
  const matrix = (
    <div className="families">
      {o.fares.map((f, i) => {
        const diff = f.total - total;
        return (
          <section key={i} className={"fare " + (i === idx ? "active" : "")}>
            <div className="between">
              <strong>{families(t)[i]}</strong>
              {i === 1 && (
                <span className="tag">
                  {t("الأكثر اختياراً", "Popular choice")}
                </span>
              )}
            </div>
            <div className="row">
              <Briefcase size={16} />
              {t("مقصورة 7 كغ", "7 kg cabin")}
            </div>
            <div className="row">
              <Luggage size={16} />
              {f.weight
                ? f.weight + t(" كغ شحن", " kg checked")
                : t("بدون شحن", "No checked bag")}
            </div>
            <div className="row">
              {i > 0 ? <Check size={16} /> : <X size={16} />}
              {
                [
                  t("تعديل برسوم", "Paid changes"),
                  t("مقعد قياسي", "Standard seat"),
                  t("تعديل مرن", "Flexible changes"),
                ][i]
              }
            </div>
            <div className="row">
              {i === 2 ? <Check size={16} /> : <X size={16} />}
              {i === 2
                ? t("استرداد جزئي", "Partial refund")
                : t("غير قابلة للاسترداد", "Non-refundable")}
            </div>
            <div className="fare-price between">
              <b>{price(f.total)}</b>
              <small dir="ltr">
                {diff
                  ? (diff > 0 ? "+" : "−") + price(Math.abs(diff))
                  : t("السعر المعروض", "Current fare")}
              </small>
            </div>
            <button
              className={i === idx ? "primary" : "outline"}
              onClick={() => {
                select({ id: o.id, weight: f.weight });
                go("checkout");
              }}
            >
              {t("اختيار ومتابعة", "Select fare")}
            </button>
          </section>
        );
      })}
    </div>
  );
  return (
    <article className="panel flight">
      <div className="flighttop">
        <div className="stack">
          <div className="between">
            <Airline id={o.airline} />
            <Bag weight={o.fares[idx].weight} />
          </div>
          {o.legs.map((l, i) => (
            <div className="segment" key={i}>
              <div className="legmeta">
                <small>{dateText(l[0].date, t)}</small>
                <bdi>{l[0].no}</bdi>
              </div>
              <Path legs={l} />
            </div>
          ))}
          <div className="between">
            <small>
              {cabins(t)[q.cabin]} · {families(t)[idx]}
            </small>
            <button className="link" onClick={details}>
              {t("تفاصيل الرحلة", "Flight details")}
            </button>
          </div>
        </div>
        <div className="quote">
          <h2>{price(total)}</h2>
          <small className="splitpay row">
            <b>deema</b>
            <span>
              {t("5 دفعات × ", "5 × ")}
              {price(total / 5)}
            </span>
          </small>
          <button className="primary" aria-expanded={open} onClick={toggle}>
            {t("عرض الأوزان والاعتماد", "View fares & select")}
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>
      {o.unknown && (
        <p className="warn">
          {t(
            "تفاصيل الوزن الإضافي تُؤكّد مع الموظف",
            "Confirm extra baggage with an agent",
          )}
        </p>
      )}
      {mobile ? (
        open && (
          <Overlay
            drawer
            title={t("مقارنة فئات التذكرة", "Compare fares")}
            close={toggle}
          >
            {matrix}
          </Overlay>
        )
      ) : (
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="fares"
              className="reveal"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {matrix}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </article>
  );
}
export function Itinerary({ o }: { o: UnifiedFlightOffer }) {
  const { t } = useApp();
  return (
    <>
      <Airline id={o.airline} />
      {o.legs.flat().map((s, i) => (
        <div className="panel stack" key={i}>
          <strong className="row">
            <Plane size={17} />
            {s.no} • {s.aircraft} • {dateText(s.date, t)}
          </strong>
          <Path legs={[s]} />
          {s.wait > 0 && (
            <div className="warn row">
              <Clock3 size={16} />
              {t("انتظار في ", "Layover in ")}
              {city(s.to, t)} • {duration(s.wait, t)}
            </div>
          )}
        </div>
      ))}
      <strong>{t("شروط التذكرة التجريبية", "Demo fare terms")}</strong>
      <p>
        {t(
          "تتضمن كل فئة حقيبة مقصورة 7 كغ. الخفيفة والعادية غير قابلتين للاسترداد والتعديل برسوم. المرنة تقبل التعديل مع فرق السعر والاسترداد الجزئي قبل الإقلاع.",
          "All fares include a 7 kg cabin bag. Light and Standard are non-refundable with paid changes. Flex allows changes with fare difference and partial refunds before departure.",
        )}
      </p>
    </>
  );
}
