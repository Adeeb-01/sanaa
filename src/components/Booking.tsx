import { Calendar } from "./Controls";
import { useState, useEffect, type FormEvent } from "react";
import {
  CheckCircle2,
  Copy,
  ShieldCheck,
  Timer,
  RefreshCw,
  Printer,
  LockKeyhole,
  Check,
} from "lucide-react";
import { useApp } from "../store/platformStore";
import {
  names,
  cabins,
  sum,
  city,
  statuses,
  payments,
  whatsapp,
  dateText,
  families,
} from "../engine/catalog";
import type { Booking, Passenger } from "../types/flight";
import { Overlay, Logo, Bag, Path, Deema, Status, Airline } from "./ui";
import { Upload, FileLink } from "./Files";
export function Checkout() {
  const {
    t,
    days,
    d,
    loading,
    error,
    refresh,
    go,
    q,
    selected,
    price,
    setLast,
    update,
    currency,
    notify,
  } = useApp();
  const o = days[3]?.find((r) => r.id === selected.id),
    f = o?.fares.find((f) => f.weight === selected.weight);
  const [pax, P] = useState<Passenger[]>(() =>
    Array.from({ length: sum(q.counts) }, () => ({
      name: "",
      passport: "",
      expiry: "",
      nationality: "",
    })),
  );
  const [phone, ph] = useState(""),
    [email, em] = useState(""),
    [payment, pay] = useState(0),
    [receipt, attach] = useState(""),
    [deadline, end] = useState(() => Date.now() + 900000),
    [left, tick] = useState(899),
    [pending, busy] = useState<typeof days | null>(null);
  const checking = pending !== null;
  const [approved, accept] = useState(f?.total);
  useEffect(() => {
    if (!pending || pending === days || !f) return;
    end(Date.now() + 900000);
    tick(899);
    accept(f.total);
    busy(null);
  }, [days, pending, f]);
  useEffect(() => {
    const timer = setInterval(
      () => tick(Math.max(0, Math.floor((deadline - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [deadline]);
  if (!o || !f || error)
    return (
      <main className="wrap content">
        <button className="outline" onClick={() => go("results")}>
          {t("العودة للنتائج", "Back to results")}
        </button>
      </main>
    );
  const types = q.counts.flatMap((n, i) => Array(n).fill(names(t)[i]));
  function fill() {
    P(
      pax.map((p, i) => ({
        ...p,
        name: ["SARA ALI", "ALI SALEM", "HANA OMAR"][i % 3],
        passport: "DEMO123" + i,
        expiry: "2032-05-01",
        nationality: "Kuwaiti",
      })),
    );
    ph("50000000");
    em("sara@example.com");
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!o || !f || Date.now() > deadline || checking || approved !== f.total)
      return;
    if (pax.some((p) => !p.expiry || p.expiry < q.legs.at(-1)!.date))
      return notify(
        t(
          "اختر تاريخ انتهاء الجواز لكل مسافر",
          "Choose a passport expiry for each traveller",
        ),
      );
    if (d.settings.required && pax.some((p) => !p.doc))
      return notify(t("أرفق صورة الجواز لكل مسافر", "Attach each passport"));
    const ref =
      "SN-2026-" +
      (1 + Math.max(1000, ...d.bookings.map((b) => Number(b.ref.slice(-4)))));
    const b: Booking = {
      ref,
      created: new Date().toISOString(),
      query: q,
      offer: o,
      fare: f,
      passengers: pax,
      phone,
      email,
      payment,
      status: 0,
      currency,
      rate: d.rates[currency],
      owner: d.settings.auto ? (d.bookings.length % 2 ? "Ali" : "Maha") : "",
      pnr: "",
      notes: "",
      receipt: payment === 2 ? receipt : undefined,
    };
    update(
      { bookings: [b, ...d.bookings] },
      "استلام طلب " + ref,
      "Request received " + ref,
    );
    setLast(ref);
    go("success");
    notify(t("تم تسجيل الطلب ", "Request received ") + ref);
  }
  return (
    <main className="wrap content">
      <div className="between">
        <h2>{t("اعتماد الرحلة", "Review your trip")}</h2>
        <button className="link" onClick={() => go("results")}>
          {t("العودة للنتائج", "Back to results")}
        </button>
      </div>
      <form onSubmit={submit} className="columns checkout" autoComplete="off">
        <div className="stack">
          <div className="between">
            <small>
              {t(
                "للمعاينة فقط. استخدم بيانات وملفات وهمية.",
                "Demo only. Use fictional information and files.",
              )}
            </small>
            <button type="button" className="link" onClick={fill}>
              {t("تعبئة تجريبية", "Fill demo data")}
            </button>
          </div>
          {pax.map((p, i) => {
            const change = (v: Partial<Passenger>) =>
              P((old) => old.map((a, j) => (j === i ? { ...a, ...v } : a)));
            return (
              <section className="panel stack" key={i}>
                <h3>
                  <span className="stepnum">1</span>
                  {t("المسافر", "Passenger")} {i + 1} • {types[i]}
                </h3>
                <div className="formgrid">
                  <label>
                    {t(
                      "الاسم بالإنجليزية كما في الجواز",
                      "Full name as in passport",
                    )}
                    <input
                      required
                      dir="ltr"
                      pattern="[a-zA-Z]([a-zA-Z .'’\-]*[a-zA-Z])"
                      value={p.name}
                      onChange={(e) =>
                        change({ name: e.target.value.toUpperCase() })
                      }
                    />
                  </label>
                  <label>
                    {t("رقم الجواز", "Passport number")}
                    <input
                      required
                      dir="ltr"
                      pattern="[a-zA-Z0-9]{5,15}"
                      value={p.passport}
                      onChange={(e) => change({ passport: e.target.value })}
                    />
                  </label>
                  <div>
                    {t("تاريخ الانتهاء", "Passport expiry")}
                    <Calendar
                      expiry
                      label={t("تاريخ الانتهاء", "Passport expiry")}
                      min={q.legs.at(-1)!.date}
                      value={p.expiry}
                      set={(expiry) => change({ expiry })}
                    />
                  </div>
                  <label>
                    {t("الجنسية", "Nationality")}
                    <input
                      required
                      value={p.nationality}
                      onChange={(e) => change({ nationality: e.target.value })}
                    />
                  </label>
                </div>
                <Upload
                  title={t("صورة الجواز", "Passport copy")}
                  required={d.settings.required}
                  value={p.doc}
                  save={(doc) => change({ doc })}
                />
                <small className="row">
                  <ShieldCheck size={16} />
                  {t(
                    "محاكاة التشفير • حفظ محلي في هذا المتصفح",
                    "Encryption simulation • local browser storage",
                  )}
                </small>
              </section>
            );
          })}
          <section className="panel stack">
            <h3>
              <span className="stepnum">2</span>
              {t("معلومات التواصل", "Contact details")}
            </h3>
            <div className="formgrid">
              <label>
                {t("واتساب الكويت", "Kuwait WhatsApp")} <bdi>+965</bdi>
                <input
                  dir="ltr"
                  type="tel"
                  required
                  pattern="[0-9]{8}"
                  placeholder="5XXXXXXX"
                  value={phone}
                  onChange={(e) => ph(e.target.value)}
                />
              </label>
              <label>
                {t("البريد الإلكتروني", "Email")}
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => em(e.target.value)}
                />
              </label>
            </div>
          </section>
          <section className="panel stack">
            <h3>
              <span className="stepnum">3</span>
              {t("اختر طريقة الدفع", "Payment preference")}
            </h3>
            {payments(t).map((text, i) => (
              <label
                className={"row payment " + (i === payment ? "active" : "")}
                key={i}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={i === payment}
                  onChange={() => pay(i)}
                />
                {text}
                {i === 0 && " × " + price(f.total / 5)}
              </label>
            ))}
            {payment === 2 && (
              <Upload
                title={t("إيصال الدفع", "Transfer receipt")}
                value={receipt}
                save={attach}
              />
            )}
            <small>
              {t(
                "يتابع المكتب إجراءات الدفع والإصدار. لن يُخصم أي مبلغ الآن.",
                "Our team handles payment and issuance. There is no charge now.",
              )}
            </small>
          </section>
        </div>
        <aside className="panel stack">
          <h3>{t("ملخص الرحلة", "Trip summary")}</h3>
          <div className="between reprice">
            <b className="row" dir="ltr">
              <Timer size={18} />
              {String(Math.floor(left / 60)).padStart(2, "0")}:
              {String(left % 60).padStart(2, "0")}
            </b>
            <span
              className={
                "row " + (left && approved === f.total ? "green" : "warn")
              }
            >
              <CheckCircle2 size={17} />
              {checking
                ? "…"
                : !left
                  ? t("انتهت صلاحية العرض", "Offer expired")
                  : approved !== f.total
                    ? t(
                        "تغيّر المبلغ، راجع السعر الجديد",
                        "Review the new total",
                      )
                    : t(
                        "تم التحقق من توفر المقعد وثبات السعر • محاكاة",
                        "Seat and fare verified • simulation",
                      )}
            </span>
            <button
              type="button"
              className="link row"
              onClick={() => {
                busy(days);
                refresh((x) => x + 1);
              }}
            >
              <RefreshCw size={15} />
              {t("تحديث السعر", "Refresh price")}
            </button>
          </div>

          <Airline id={o.airline} />
          {o.legs.map((l, i) => (
            <div key={i}>
              <small>{dateText(l[0].date, t, true)}</small>
              <Path legs={l} />
            </div>
          ))}
          <Bag weight={f.weight} />
          <small>
            {cabins(t)[q.cabin]} • {families(t)[o.fares.indexOf(f)]}
          </small>
          {q.counts.map(
            (n, i) =>
              n > 0 && (
                <div className="between" key={i}>
                  <span>
                    {names(t)[i]} × {n}
                  </span>
                  <b>{price(f.parts[i])}</b>
                </div>
              ),
          )}
          <div className="between total">
            <strong>{t("الإجمالي", "Total")}</strong>
            <h2>{price(f.total)}</h2>
          </div>
          <Deema value={f.total} />
          <button
            className="primary"
            disabled={!left || loading || checking || approved !== f.total}
          >
            {t("اعتماد الرحلة", "Submit request")}
          </button>
        </aside>
      </form>
    </main>
  );
}
export function Success() {
  const { d, last, t, go, notify } = useApp(),
    b = d.bookings.find((x) => x.ref === last);
  if (!b)
    return (
      <main className="wrap content">
        <button className="outline" onClick={() => go("home")}>
          {t("الرئيسية", "Home")}
        </button>
      </main>
    );
  const l = b.query.legs[0];
  return (
    <main className="wrap content narrow">
      <section className="panel stack center">
        <CheckCircle2 size={60} className="green" />
        <h2>{t("تم استلام طلب حجزك بنجاح", "Booking request received")}</h2>
        <button
          className="ref row"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(last);
              notify(t("تم النسخ", "Copied"));
            } catch {
              notify(last);
            }
          }}
        >
          <bdi>{last}</bdi>
          <Copy size={18} />
        </button>
        <Status value={b.status === 0 ? 1 : b.status} />
        {b.status < 2 && (
          <p>
            {t(
              "يراجع فريق سفريات سناء تورز طلبك وسيتواصل معك لإتمام الدفع وإصدار التذكرة. الرقم أعلاه مرجع للطلب.",
              "Sana Tours will review your request and contact you for payment and ticketing. This is your request reference.",
            )}
          </p>
        )}
        <button className="primary" onClick={() => go("track")}>
          {t("تتبع حالة طلبي الآن", "Track request")}
        </button>
        <a
          target="_blank"
          rel="noreferrer"
          className="outline"
          href={whatsapp(
            t(
              "مرحباً سناء تورز، أود متابعة طلب الحجز ",
              "Sana Tours, please check booking ",
            ) +
              last +
              " • " +
              l.from +
              " – " +
              l.to +
              " • " +
              l.date,
          )}
        >
          {t("إرسال الطلب عبر واتساب المكتب", "Message our office")} • 50284900
        </a>
      </section>
    </main>
  );
}
export function Track() {
  const { t, d, last, savedPrice } = useApp();
  const recent = d.bookings.find((b) => b.ref === last);
  const [ref, R] = useState(last),
    [phone, P] = useState(recent?.phone || ""),
    [key, K] = useState(""),
    [issue, I] = useState(false),
    [otp, O] = useState(false),
    [code, C] = useState(""),
    [unlock, U] = useState(false),
    [bad, B] = useState(false);
  const b = d.bookings.find((b) => b.ref === key);
  function lookup(r: string, p: string) {
    const match = d.bookings.find(
      (b) =>
        b.ref === r.trim().toUpperCase() &&
        b.phone === p.trim().replace(/^\+?965(?=\d{8}$)/, ""),
    );
    K(match?.ref || "");
    I(!match);
    U(false);
    R(r);
    P(p);
  }
  return (
    <main className="wrap content narrow">
      <form
        className="panel stack noprint"
        onSubmit={(e) => {
          e.preventDefault();
          lookup(ref, phone);
        }}
      >
        <h2>{t("تتبع حجزي", "Track booking")}</h2>
        <div className="formgrid">
          <label>
            {t("الرقم المرجعي", "Reference")}
            <input
              required
              dir="ltr"
              value={ref}
              onChange={(e) => R(e.target.value)}
              placeholder="SN-2026-XXXX"
            />
          </label>
          <label>
            {t("رقم الهاتف", "Phone number")} <bdi>+965</bdi>
            <input
              required
              dir="ltr"
              type="tel"
              value={phone}
              onChange={(e) => P(e.target.value)}
            />
          </label>
        </div>
        <button className="primary">{t("تتبع الحجز", "Track booking")}</button>
        {issue && (
          <p className="warn">
            {t(
              "تحقق من الرقم المرجعي والهاتف",
              "Check reference and phone number",
            )}
          </p>
        )}
        <small>{t("طلبات تجريبية للمعاينة", "Preview shortcuts")}</small>
        <div className="chips">
          {[
            d.bookings[0],
            d.bookings.find((o) => o.status === 2),
            d.bookings.find((o) => o.status === 3),
          ]
            .filter((v, i, a) => v && a.indexOf(v) === i)
            .map(
              (o) =>
                o && (
                  <button
                    type="button"
                    key={o.ref}
                    onClick={() => lookup(o.ref, o.phone)}
                  >
                    <bdi>{o.ref}</bdi> • {statuses(t)[o.status]}
                  </button>
                ),
            )}
        </div>
      </form>
      {b && (
        <>
          <section className="panel stack noprint">
            <div className="between">
              <h3>{b.ref}</h3>
              <Status value={b.status} />
            </div>
            {b.status !== 4 && (
              <div className="steps">
                {[
                  t("استلام الطلب", "Received"),
                  ...statuses(t).slice(1, 4),
                ].map((s, i) => (
                  <div key={i} className={i <= b.status ? "reached" : ""}>
                    <b>{i <= b.status ? <Check size={16} /> : i + 1}</b>
                    {s}
                  </div>
                ))}
              </div>
            )}
            <Path legs={b.offer.legs[0]} />
            <div className="between">
              <Bag weight={b.fare.weight} />
              <strong>{savedPrice(b)}</strong>
            </div>
            {!unlock ? (
              <button
                className="outline"
                onClick={() => {
                  O(true);
                  C("");
                  B(false);
                }}
              >
                <LockKeyhole size={17} />
                {b.status === 3
                  ? t("عرض التذكرة الإلكترونية", "View e-ticket")
                  : t("عرض بيانات المسافرين", "View passengers")}
              </button>
            ) : (
              b.passengers.map((p, i) => (
                <div key={i}>
                  {p.name} • {p.passport} • {p.nationality} • {p.expiry}
                </div>
              ))
            )}
          </section>
          {unlock && b.status === 3 && <Ticket b={b} />}
        </>
      )}
      {otp && (
        <Overlay
          title={t("التحقق من الهوية", "Identity check")}
          close={() => O(false)}
        >
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (code === "1234") {
                U(true);
                O(false);
                setTimeout(
                  () => document.getElementById("ticket")?.scrollIntoView(),
                  50,
                );
              } else B(true);
            }}
          >
            <p>
              {t(
                "أدخل رمز التحقق. رمز المعاينة هو 1234",
                "Enter the verification code. Preview code 1234",
              )}
            </p>
            <input
              className="otp"
              aria-label="OTP"
              autoComplete="one-time-code"
              autoFocus
              maxLength={4}
              inputMode="numeric"
              value={code}
              onChange={(e) => C(e.target.value)}
            />
            {bad && (
              <p className="warn">{t("الرمز غير صحيح", "Invalid code")}</p>
            )}
            <button className="primary">{t("تحقق", "Verify")}</button>
          </form>
        </Overlay>
      )}
    </main>
  );
}
function Ticket({ b }: { b: Booking }) {
  const { t } = useApp();
  return (
    <div id="ticket" className="ticket panel stack">
      <div className="between">
        <Logo />
        <div>
          <h3>{t("تذكرة إلكترونية", "E-Ticket")}</h3>
          <small>
            {t(
              "للمعاينة فقط • غير صالحة للسفر",
              "Demo only • Not valid for travel",
            )}
          </small>
        </div>
      </div>
      <div className="stub between">
        <div>
          <small>{t("رمز الحجز", "Booking code")} · PNR</small>
          <h2 dir="ltr">{b.pnr}</h2>
        </div>
        <div>
          <small>{t("مرجع الطلب", "Reference")}</small>
          <bdi>{b.ref}</bdi>
        </div>
      </div>
      <div className="between ticketname">
        <div>
          <small>{t("المسافرون", "Passengers")}</small>
          {b.passengers.map((p, i) => (
            <strong dir="ltr" className="block" key={i}>
              {p.name}
            </strong>
          ))}
        </div>
        <Airline id={b.offer.airline} />
      </div>
      {b.offer.legs.flat().map((l, i) => (
        <div className="ticketleg" key={i}>
          <div className="between">
            <strong>
              {city(l.from, t)} / {city(l.to, t)}
            </strong>
            <bdi>
              {l.no} · {l.date}
            </bdi>
          </div>
          <Path legs={[l]} />
        </div>
      ))}
      <table className="allowances">
        <thead>
          <tr>
            <th>{t("الدرجة", "Class")}</th>
            <th>{t("المقصورة", "Cabin")}</th>
            <th>{t("الشحن", "Checked")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{cabins(t)[b.query.cabin]}</td>
            <td>7 {t("كغ", "kg")}</td>
            <td>
              {b.fare.weight
                ? b.fare.weight + t(" كغ", " kg")
                : t("غير مشمول", "Not included")}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="tear" />
      <div className="between ticketfoot">
        <div>
          <strong>SANA TOURS · KUWAIT</strong>
          <small dir="ltr">+965 22250177 · +965 50284900</small>
        </div>
        <svg viewBox="0 0 210 42" width="210" height="42" aria-hidden="true">
          {Array.from({ length: 70 }, (_, i) => (
            <rect
              key={i}
              x={i * 3}
              width={
                (((b.ref + b.pnr).charCodeAt(i % (b.ref + b.pnr).length) +
                  i * i) %
                  4) *
                  0.6 +
                0.8
              }
              height={42}
              fill="currentColor"
            />
          ))}
        </svg>
      </div>
      <div className="noprint stack">
        {b.ticket && <FileLink label="PDF" id={b.ticket} />}
        <button className="primary" onClick={() => window.print()}>
          <Printer size={18} />
          {t("طباعة / حفظ PDF", "Print / Save PDF")}
        </button>
      </div>
    </div>
  );
}
