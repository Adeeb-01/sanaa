import { Orders } from "./Tables";
import { Choice } from "./Controls";
import { Insights } from "./Insights";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  SlidersHorizontal,
  Settings2,
  Banknote,
  Images,
  Globe2,
  UserRound,
  MessageCircle,
} from "lucide-react";
import { api, useApp } from "../store/platformStore";
import { Logo, Overlay, Status, Bag, Airline, Path } from "./ui";
import { Upload, FileLink } from "./Files";
import {
  today,
  payments,
  money,
  statuses,
  whatsapp,
  cabins,
} from "../engine/catalog";
import type { Booking, Page } from "../types/flight";
import { Admin } from "./Admin";
function useFinance(allowed: boolean) {
  const { d } = useApp(),
    [nets, N] = useState<Record<string, number>>({});
  const orders = JSON.stringify(
    d.bookings.map((b) => ({
      ref: b.ref,
      query: b.query,
      id: b.offer.id,
      weight: b.fare.weight,
    })),
  );
  useEffect(() => {
    if (!allowed) return;
    let live = true;
    const arr = JSON.parse(orders);
    api<number[]>({ action: "finance", orders: arr })
      .then((v) => {
        if (live) N(Object.fromEntries(v.map((n, i) => [arr[i].ref, n])));
      })
      .catch(() => N({}));
    return () => {
      live = false;
    };
  }, [orders, allowed]);
  return nets;
}
export function Office() {
  const { t, en, english, role, d, go, admin } = useApp(),
    manager = role === "admin",
    page = manager ? admin : "orders";
  const pages: Page[] = [
    "overview",
    "orders",
    "pricing",
    "rates",
    "settings",
    "content",
  ];
  const titles = [
    t("لوحة القيادة", "Overview"),
    t("طلبات الحجز", "Bookings"),
    t("هوامش الربح", "Markup rules"),
    t("أسعار الصرف", "Exchange rates"),
    t("الصلاحيات والسجل", "Access & audit"),
    t("العروض والمزودون", "Deals & suppliers"),
  ];
  const nets = useFinance(manager || d.settings.reveal);
  const [ref, open] = useState("");
  const b = d.bookings.find((b) => b.ref === ref);
  const issued = d.bookings.filter((b) => b.status === 3);
  const kwd = (v: number) => money(v, "KWD", 1, t);
  const kpis = manager
    ? [
        kwd(issued.reduce((s, b) => s + b.fare.total, 0)),
        issued.every((b) => b.ref in nets)
          ? kwd(issued.reduce((s, b) => s + b.fare.total - nets[b.ref], 0))
          : "…",
        d.bookings.length,
        Math.round((d.bookings.length * 100) / Math.max(1, d.searches.length)) +
          "%",
      ]
    : [0, 1, 2, 3].map(
        (i) =>
          d.bookings.filter(
            (b) => b.status === i && (i !== 3 || b.issued === today()),
          ).length,
      );
  const lastSale = issued[0];
  const indicators = manager
    ? [
        lastSale ? "+ " + kwd(lastSale.fare.total) : "—",
        lastSale && lastSale.ref in nets
          ? "+ " + kwd(lastSale.fare.total - nets[lastSale.ref])
          : "—",
        "+" +
          d.bookings.filter(
            (b) =>
              b.created.slice(0, 10) === new Date().toISOString().slice(0, 10),
          ).length,
        d.searches.length + " " + t("بحث", "searches"),
      ]
    : [0, 1, 2, 3].map(
        (i) =>
          d.bookings.filter(
            (b) =>
              b.status === i && !b.owner && (i !== 3 || b.issued === today()),
          ).length,
      );
  const captions = manager
    ? [
        t("مبيعات التذاكر الصادرة", "Ticket sales"),
        t("صافي أرباح الهوامش", "Margin profit"),
        t("إجمالي الطلبات", "Total orders"),
        t("تحويل البحث إلى طلب", "Search conversion"),
      ]
    : [...statuses(t).slice(0, 3), t("تذاكر صادرة اليوم", "Issued today")];
  return (
    <main className="office">
      <aside>
        <Logo />
        <small>
          {manager
            ? t("إدارة المنصة", "Administration")
            : t("مكتب الحجوزات", "Reservations")}
        </small>
        <div>
          {pages.map((p, i) => {
            const Icon = [
              LayoutDashboard,
              ClipboardList,
              SlidersHorizontal,
              Banknote,
              Settings2,
              Images,
            ][i];
            return (
              (manager || i === 1) && (
                <button
                  key={p}
                  className={"row " + (page === p ? "active" : "")}
                  onClick={(event) => {
                    go(p);
                    event.currentTarget.scrollIntoView({
                      block: "nearest",
                      inline: "center",
                    });
                  }}
                >
                  <Icon size={19} />
                  {titles[i]}
                </button>
              )
            );
          })}
        </div>
      </aside>
      <section className="stack">
        <div className="between">
          <div>
            <small>
              {manager
                ? t("لوحة المدير", "Manager")
                : t("لوحة الموظف", "Travel agent")}
            </small>
            <h2>{titles[pages.indexOf(page)]}</h2>
          </div>
          <div className="row">
            <button className="row outline" onClick={() => english(!en)}>
              <Globe2 size={16} />
              {t("EN", "عربي")}
            </button>
            <UserRound />
          </div>
        </div>
        {["orders", "overview"].includes(page) ? (
          <>
            <div className="kpis">
              {kpis.map((v, i) => (
                <div className="panel" key={i}>
                  <small>{captions[i]}</small>
                  <h2>{v}</h2>
                  <small className="indicator">
                    <bdi>{indicators[i]}</bdi>{" "}
                    {manager
                      ? i < 2
                        ? t("آخر تذكرة", "Latest ticket")
                        : i === 2
                          ? t("اليوم", "Today")
                          : ""
                      : t("دون إسناد", "unassigned")}
                  </small>
                </div>
              ))}
            </div>
            {page === "overview" && <Insights nets={nets} />}
            <Orders open={open} />
          </>
        ) : (
          <Admin />
        )}
      </section>
      {b && (
        <Overlay drawer title={b.ref} close={() => open("")}>
          <EditOrder
            b={b}
            net={manager || d.settings.reveal ? nets[b.ref] : undefined}
            close={() => open("")}
          />
        </Overlay>
      )}
    </main>
  );
}
function EditOrder({
  b,
  net,
  close,
}: {
  b: Booking;
  net?: number;
  close: () => void;
}) {
  const { d, t, update, notify, savedPrice } = useApp(),
    [draft, D] = useState(b),
    [preview, show] = useState(false);
  const [invalid, invalidPnr] = useState(false);
  const patch = (v: Partial<Booking>) => D((old) => ({ ...old, ...v }));
  const text =
    t("سفريات سناء تورز • طلبكم ", "Sana Tours • Request ") +
    b.ref +
    " • " +
    statuses(t)[b.status] +
    (b.status === 3 ? " • PNR " + b.pnr : "") +
    " • " +
    t("للمتابعة 22250177", "Support 22250177");
  function save() {
    if (draft.status === 3 && !/^[A-Z0-9]{5,8}$/.test(draft.pnr))
      return invalidPnr(true);
    const next = {
      ...draft,
      issued: draft.status === 3 ? b.issued || today() : undefined,
    };
    const changes = [
      draft.status !== b.status
        ? "status " + b.status + " → " + draft.status
        : "",
      draft.owner !== b.owner ? "assign " + draft.owner : "",
      draft.pnr !== b.pnr ? "PNR" : "",
      draft.ticket !== b.ticket ? "PDF" : "",
      draft.notes !== b.notes ? "notes" : "",
    ]
      .filter(Boolean)
      .join(" • ");
    if (changes)
      update(
        { bookings: d.bookings.map((o) => (o.ref === b.ref ? next : o)) },
        "تعديل " + b.ref + " • " + changes,
        "Updated " + b.ref + " • " + changes,
      );
    notify(t("تم حفظ الطلب", "Saved"));
    close();
  }
  return (
    <>
      <div className="between">
        <Status value={b.status} />
        <strong>{savedPrice(b)}</strong>
      </div>
      {net !== undefined && (
        <div className="hint">
          {t("الصافي", "Net")} {savedPrice(b, net)} • {t("الربح", "Margin")}{" "}
          {savedPrice(b, b.fare.total - net)}
        </div>
      )}
      <div className="panel stack">
        <Airline id={b.offer.airline} />
        {b.offer.legs.map((l, i) => (
          <div key={i}>
            <small>
              {l[0].date} • {l.map((s) => s.no).join(" / ")} •{" "}
              {cabins(t)[b.query.cabin]}
            </small>
            <Path legs={l} />
          </div>
        ))}
        <div className="between">
          <Bag weight={b.fare.weight} />
          {payments(t)[b.payment]}
        </div>
        {b.receipt && (
          <FileLink id={b.receipt} label={t("إيصال الدفع", "Receipt")} />
        )}
      </div>
      {b.passengers.map((p, i) => (
        <div key={i}>
          <strong>{p.name}</strong>
          <small>
            {p.passport} • {p.expiry} • {p.nationality}
          </small>
          {p.doc && (
            <FileLink id={p.doc} label={t("صورة الجواز", "Passport")} />
          )}
        </div>
      ))}
      <div className="break-all" dir="ltr">
        +965 {b.phone} • {b.email}
      </div>
      <div className="formgrid">
        <label>
          {t("الحالة", "Status")}
          <Choice
            label={t("الحالة", "Status")}
            value={draft.status}
            options={statuses(t)}
            change={(v) => patch({ status: +v })}
          />
        </label>
        <label>
          {t("إسناد إلى", "Assign to")}
          <Choice
            label={t("إسناد إلى", "Assign to")}
            value={draft.owner}
            options={[
              ["", "—"],
              ["Ali", "Ali"],
              ["Maha", "Maha"],
            ]}
            change={(owner) => patch({ owner })}
          />
        </label>
      </div>
      <label>
        PNR
        <input
          value={draft.pnr}
          maxLength={8}
          placeholder="ABC123"
          dir="ltr"
          onChange={(e) => patch({ pnr: e.target.value.toUpperCase().trim() })}
        />
      </label>
      {invalid && (
        <p role="alert" className="warn">
          {t("أدخل PNR من 5 إلى 8 أحرف أو أرقام", "Enter a 5–8 character PNR")}
        </p>
      )}
      <Upload
        pdf
        title={t("إرفاق التذكرة", "Attach ticket")}
        value={draft.ticket}
        save={(ticket) => patch({ ticket })}
      />
      <label>
        {t("ملاحظات داخلية", "Internal notes")}
        <textarea
          value={draft.notes}
          onChange={(e) => patch({ notes: e.target.value })}
        />
      </label>
      <button className="primary" onClick={save}>
        {t("حفظ التغييرات", "Save changes")}
      </button>
      <button className="outline" onClick={() => show(!preview)}>
        <MessageCircle size={16} />
        {t("معاينة آخر حالة محفوظة وإرسالها", "Preview last saved status")}
      </button>
      {preview && (
        <>
          <p>{text}</p>
          <a
            className="primary"
            href={whatsapp(text, b.phone)}
            target="_blank"
            rel="noreferrer"
          >
            {t("إرسال عبر واتساب", "Send via WhatsApp")}
          </a>
        </>
      )}
    </>
  );
}
