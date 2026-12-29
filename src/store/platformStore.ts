"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type {
  Data,
  Lang,
  Page,
  Query,
  Role,
  UnifiedFlightOffer,
  Booking,
} from "../types/flight";
import { money, queryFor } from "../engine/catalog";
const KEY = "sana.preview.v1";
export async function api<T>(body: object): Promise<T> {
  const res = await fetch("/api/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Error("Demo unavailable");
  return res.json();
}
export function usePlatform() {
  const [epoch, bump] = useState(0);
  const [data, setData] = useState<Data | null>(null),
    [en, english] = useState(false),
    [role, setRole] = useState<Role>("client"),
    [page, setPage] = useState<Page>("home"),
    [admin, setAdmin] = useState<Page>("overview");
  const [currency, setCurrency] = useState("KWD"),
    [q, setQ] = useState<Query>(() => queryFor()),
    [days, setDays] = useState<UnifiedFlightOffer[][]>([]),
    [loading, load] = useState(false),
    [error, fail] = useState(false),
    [revision, refresh] = useState(0);
  const [selected, select] = useState({ id: "", weight: 0 }),
    [last, setLast] = useState("");
  const t: Lang = (a, b) => (en ? b : a);
  function notify(s: string) {
    toast(s);
  }
  function persist(d: Data) {
    setData(d);
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch {
      notify(t("تعذّر حفظ العرض محلياً", "Unable to save locally"));
    }
  }
  async function reset() {
    fail(false);
    toast.dismiss();
    try {
      const d = await api<Data>({ action: "seed" });
      persist(d);
      bump((x) => x + 1);
      setRole("client");
      setPage("home");
      setAdmin("overview");
      setQ(queryFor());
      setCurrency("KWD");
      setLast("");
      setDays([]);
      document.getElementById("main")?.scrollTo(0, 0);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setData(JSON.parse(saved));
      else void reset();
    } catch {
      void reset();
    }
    function sync(e: StorageEvent) {
      if (e.key === KEY && e.newValue) {
        const next: Data = JSON.parse(e.newValue);
        setData((old) => {
          if (old && next.bookings.length > old.bookings.length)
            queueMicrotask(() =>
              notify("SANA TOURS • " + next.bookings[0].ref),
            );
          return next;
        });
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.documentElement.lang = en ? "en" : "ar";
  }, [en]);
  function update(patch: Partial<Data>, ar?: string, eng?: string) {
    if (!data) return;
    const audit =
      ar && eng
        ? [{ date: new Date().toISOString(), role, ar, en: eng }, ...data.audit]
        : data.audit;
    persist({ ...data, ...patch, audit });
  }
  function go(p: Page) {
    if (role === "client") setPage(p);
    else setAdmin(p);
    document.getElementById("main")?.scrollTo(0, 0);
  }
  function switchRole(r: Role) {
    setRole(r);
    document.getElementById("main")?.scrollTo(0, 0);
    if (
      r !== "client" &&
      data?.bookings[0]?.status === 0 &&
      data.bookings[0].ref === last
    )
      notify(t("طلب جديد • ", "New request • ") + data.bookings[0].ref);
  }
  function find(query: Query) {
    setQ(query);
    setDays([]);
    load(true);
    refresh((x) => x + 1);
    go("results");
    if (data)
      update({
        searches: [
          ...data.searches,
          {
            to: query.legs[0].to,
            weight: query.weight ?? (query.bags ? 20 : 0),
          },
        ],
      });
  }
  const pricingKey = JSON.stringify(data?.pricing);
  const needsOffers = page === "results" || page === "checkout";
  useEffect(() => {
    if (!needsOffers || !pricingKey) return;
    let valid = true;
    fail(false);
    Promise.all([
      api<UnifiedFlightOffer[][]>({
        action: "search",
        q,
        p: JSON.parse(pricingKey),
      }),
      new Promise((resolve) => setTimeout(resolve, loading ? 1000 : 0)),
    ])
      .then(([d]) => {
        if (valid) {
          setDays(d);
          load(false);
        }
      })
      .catch(() => {
        if (valid) {
          fail(true);
          load(false);
        }
      });
    return () => {
      valid = false;
    };
  }, [q, pricingKey, revision, needsOffers]);
  const price = (v: number) =>
    money(v, currency, data?.rates[currency] || 1, t);
  const savedPrice = (b: Booking, v = b.fare.total) =>
    money(v, b.currency, b.rate, t);
  return {
    epoch,
    d: data!,
    en,
    english,
    role,
    switchRole,
    page,
    admin,
    currency,
    setCurrency,
    q,
    days,
    loading,
    error,
    refresh,
    revision,
    selected,
    select,
    t,
    notify,
    update,
    go,
    find,
    price,
    savedPrice,
    last,
    setLast,
    reset,
  };
}
export const Context = createContext<ReturnType<typeof usePlatform> | null>(
  null,
);
export const useApp = () => useContext(Context)!;
