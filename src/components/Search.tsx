import { useState } from "react";
import { motion } from "motion/react";
import { Command } from "cmdk";
import { Picker, Calendar, Choice } from "./Controls";
import {
  ArrowRightLeft,
  ArrowLeftRight,
  ArrowLeft,
  Route,
  UsersRound,
  Search as SearchIcon,
  PlaneTakeoff,
  PlaneLanding,
  ChevronDown,
  Plus,
  Minus,
  X,
  MapPin,
} from "lucide-react";
import { useApp } from "../store/platformStore";
import {
  cities,
  city,
  shift,
  today,
  names,
  cabins,
  sum,
} from "../engine/catalog";
import type { Leg } from "../types/flight";
import { Switch } from "./ui";
function Airport({
  from,
  value,
  set,
}: {
  from: boolean;
  value: string;
  set: (v: string) => void;
}) {
  const { t } = useApp(),
    label = from ? t("من", "From") : t("إلى", "To");
  const norm = (s: string) => s.toLowerCase().replace(/[أإآ]/g, "ا").trim();
  const popular = ["KWI", "DXB", "IST", "TBS", "BAH"];
  return (
    <Picker
      title={label}
      className="places"
      button={
        <button type="button" className="field airport" aria-label={label}>
          {from ? <PlaneTakeoff /> : <PlaneLanding />}
          <span>
            <small>{label}</small>
            <strong>
              {city(value, t)} <bdi>{value}</bdi>
            </strong>
          </span>
        </button>
      }
    >
      {(close) => (
        <Command
          loop
          label={label}
          filter={(item, term) =>
            norm(item + " " + cities[item]?.join(" ")).includes(norm(term))
              ? 1
              : 0
          }
        >
          <div className="row searchterm">
            <SearchIcon size={18} />
            <Command.Input
              aria-label={label}
              autoComplete="off"
              placeholder={t("مدينة أو رمز مطار…", "City or airport code…")}
            />
          </div>
          <Command.List>
            <Command.Empty>
              {t("لا توجد مطارات مطابقة", "No matching airports")}
            </Command.Empty>
            {[
              popular,
              Object.keys(cities).filter((c) => !popular.includes(c)),
            ].map((list, i) => (
              <Command.Group
                key={i}
                heading={
                  i
                    ? t("مطارات أخرى", "Other airports")
                    : t("المطارات الشائعة", "Popular airports")
                }
              >
                {list.map((id) => (
                  <Command.Item
                    key={id}
                    value={id}
                    onSelect={() => {
                      set(id);
                      close();
                    }}
                  >
                    <MapPin size={16} />
                    <span>{city(id, t)}</span>
                    <bdi>{id}</bdi>
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      )}
    </Picker>
  );
}
export function Search({ close }: { close?: () => void }) {
  const { t, q, find, notify } = useApp(),
    [s, set] = useState(q);
  const first = s.legs[0];
  const ret = (leg: Leg): Leg => ({
    from: leg.to,
    to: leg.from,
    date: s.legs[1]?.date > leg.date ? s.legs[1].date : shift(leg.date, 3),
  });
  function change(i: number, patch: Partial<Leg>) {
    const legs = s.legs.map((l) => ({ ...l }));
    Object.assign(legs[i], patch);
    if (s.trip === 0 && i === 0) legs[1] = ret(legs[0]);
    for (let j = 1; j < legs.length; j++)
      if (legs[j].date < legs[j - 1].date) legs[j].date = legs[j - 1].date;
    set({ ...s, legs });
  }
  const travellers = (
    <Picker
      title={t("المسافرون والدرجة", "Travellers & class")}
      button={
        <button className="field travellers">
          <UsersRound />
          <span>
            <small>{t("المسافرون والدرجة", "Travellers & class")}</small>
            <strong>
              {sum(s.counts)}{" "}
              {t("مسافر", sum(s.counts) > 1 ? "travellers" : "traveller")} ·{" "}
              {cabins(t)[s.cabin]}
            </strong>
          </span>
          <ChevronDown size={16} />
        </button>
      }
    >
      {(close) => (
        <div className="stack counts">
          {names(t).map((name, i) => (
            <div key={i} className="between">
              <div>
                <strong>{name}</strong>
                <small>
                  {
                    [
                      t("12 سنة فأكثر", "12+ years"),
                      t("من 2 إلى 11 سنة", "2–11 years"),
                      t("أقل من سنتين", "Under 2"),
                    ][i]
                  }
                </small>
              </div>
              <div className="row">
                {[-1, 0, 1].map((n) =>
                  n === 0 ? (
                    <strong key={n}>{s.counts[i]}</strong>
                  ) : (
                    <button
                      key={n}
                      aria-label={name + n}
                      className="icon"
                      disabled={
                        n === 1
                          ? sum(s.counts) >= 9 ||
                            (i === 2 && s.counts[i] >= s.counts[0])
                          : s.counts[i] <=
                            (i === 0 ? Math.max(s.counts[2], 1) : 0)
                      }
                      onClick={() => {
                        const counts = structuredClone(s.counts);
                        counts[i] += n;
                        set({ ...s, counts });
                      }}
                    >
                      {n === 1 ? <Plus /> : <Minus />}
                    </button>
                  ),
                )}
              </div>
            </div>
          ))}
          <Choice
            label={t("درجة السفر", "Cabin class")}
            value={s.cabin}
            change={(c) => set({ ...s, cabin: +c })}
            options={cabins(t)}
          />
          <button className="primary" onClick={close}>
            {t("تم", "Done")}
          </button>
        </div>
      )}
    </Picker>
  );
  return (
    <div className="searchbox stack">
      <div className="row modes">
        {[
          t("ذهاب وعودة", "Round trip"),
          t("ذهاب فقط", "One way"),
          t("وجهات متعددة", "Multi-city"),
        ].map((v, i) => {
          const Icon = [ArrowLeftRight, ArrowLeft, Route][i];
          return (
            <button
              key={i}
              aria-pressed={s.trip === i}
              className={"row " + (s.trip === i ? "active" : "")}
              onClick={() =>
                set({
                  ...s,
                  trip: i,
                  legs: i === 1 ? [first] : [first, ret(first)],
                })
              }
            >
              {s.trip === i && <motion.i layoutId="trip-tab" />}
              <Icon size={17} />
              {v}
            </button>
          );
        })}
      </div>
      {s.legs.slice(0, s.trip === 2 ? 5 : 1).map((leg, i) => (
        <div key={i} className={"fields " + (s.trip === 2 ? "multi" : "")}>
          <div className="pair">
            <Airport
              value={leg.from}
              from
              set={(from) => change(i, { from })}
            />
            <button
              className="swap icon"
              aria-label="Swap"
              onClick={() => change(i, { from: leg.to, to: leg.from })}
            >
              <ArrowRightLeft size={17} />
            </button>
            <Airport
              value={leg.to}
              from={false}
              set={(to) => change(i, { to })}
            />
          </div>
          <Calendar
            value={leg.date}
            min={i ? s.legs[i - 1].date : today()}
            until={s.trip === 0 ? s.legs[1].date : undefined}
            label={
              s.trip === 0
                ? t("المغادرة والعودة", "Departure & return")
                : t("المغادرة", "Departure")
            }
            set={(date, end) =>
              end
                ? set({
                    ...s,
                    legs: [
                      { ...leg, date },
                      { ...s.legs[1], date: end },
                    ],
                  })
                : change(i, { date })
            }
          />
          {i === 0 ? (
            travellers
          ) : i > 1 ? (
            <button
              className="row"
              onClick={() =>
                set({ ...s, legs: s.legs.filter((_, k) => k !== i) })
              }
            >
              <X size={15} />
              {t("حذف", "Remove")}
            </button>
          ) : null}
        </div>
      ))}
      {s.trip === 2 && s.legs.length < 5 && (
        <button
          className="link row"
          onClick={() => {
            const l = s.legs.at(-1)!;
            set({
              ...s,
              legs: [
                ...s.legs,
                { from: l.to, to: l.from, date: shift(l.date, 2) },
              ],
            });
          }}
        >
          <Plus size={16} />
          {t("إضافة رحلة", "Add flight")}
        </button>
      )}
      <div className="between actions">
        <div className="row">
          <Switch
            value={s.bags}
            set={(bags) => set({ ...s, bags, weight: bags ? 20 : 0 })}
          >
            {t("تشمل أمتعة شحن (20 كغ+)", "Checked bags (20 kg+)")}
          </Switch>
          <Switch value={s.direct} set={(direct) => set({ ...s, direct })}>
            {t("رحلات مباشرة فقط", "Nonstop only")}
          </Switch>
        </div>
        <button
          className="primary searchbtn"
          onClick={() => {
            if (s.legs.some((l) => l.to === l.from || l.date < today()))
              return notify(
                t(
                  "راجع المطارات وتواريخ السفر",
                  "Check airports and travel dates",
                ),
              );
            close?.();
            find(s);
          }}
        >
          <SearchIcon size={21} />
          {t("ابحث عن الرحلات", "Search flights")}
        </button>
      </div>
    </div>
  );
}
