import { useEffect, useState } from "react";
import { Picker } from "./Controls";
import { api } from "../store/platformStore";
import useEmblaCarousel from "embla-carousel-react";
import { Check } from "lucide-react";
import {
  Globe2,
  ChevronDown,
  Phone,
  Plane,
  Ticket,
  Tags,
  ArrowLeft,
  ArrowRight,
  Headset,
  ShieldCheck,
  WalletCards,
  MapPin,
  BriefcaseBusiness,
  Menu,
} from "lucide-react";
import { useApp } from "../store/platformStore";
import { queryFor, whatsapp } from "../engine/catalog";
import { Logo } from "./ui";
import { Search } from "./Search";
import { Results } from "./Results";
import { Checkout, Success, Track } from "./Booking";
function Whats() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M4 17a10 10 0 1 1 3.5 3.5L2 22Z" />
      <path
        stroke="none"
        fill="currentColor"
        d="M7 6.7q1.6-1 2.2.4l1 2.3-1.3 1.7q1.2 2.6 4.1 3.7l1.5-1.8 3 1.5q.5 3-3.1 3-5-.8-8-7-.7-2.2.6-3.8"
      />
    </svg>
  );
}
export function Storefront() {
  const { t, en, english, d, currency, setCurrency, go, page } = useApp(),
    [menu, toggle] = useState(false);
  const home = (deals = false) => {
    toggle(false);
    go("home");
    if (deals)
      setTimeout(
        () =>
          document
            .getElementById("deals")
            ?.scrollIntoView({ behavior: "smooth" }),
        50,
      );
  };
  return (
    <>
      <header className="noprint">
        <div className="wrap between">
          <button aria-label="Home" onClick={() => home()}>
            <Logo />
          </button>
          <nav className={"row " + (menu ? "open" : "")}>
            <button
              className={"row " + (page !== "track" ? "active" : "")}
              onClick={() => home()}
            >
              <Plane size={18} />
              {t("رحلات الطيران", "Flights")}
            </button>
            <button className="row" onClick={() => home(true)}>
              <Tags size={18} />
              {t("عروض سناء تورز", "Deals")}
            </button>
            <button
              className={"row " + (page === "track" ? "active" : "")}
              onClick={() => {
                toggle(false);
                go("track");
              }}
            >
              <Ticket size={18} />
              {t("تتبع حجزي", "Track booking")}
            </button>
          </nav>
          <div className="row tools">
            <Picker
              className="preferences"
              title={t("اللغة والعملة", "Language & currency")}
              button={
                <button className="row pref">
                  <Globe2 size={18} />
                  <span>{en ? "English" : "العربية"}</span>
                  <bdi>{currency}</bdi>
                  <ChevronDown size={16} />
                </button>
              }
            >
              {(close) => (
                <div className="stack">
                  <div>
                    <small>{t("اللغة", "Language")}</small>
                    <div className="chips">
                      {["العربية", "English"].map((l, i) => (
                        <button
                          key={i}
                          className={en === !!i ? "active" : ""}
                          onClick={() => {
                            english(!!i);
                            close();
                          }}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <small>{t("عملة العرض", "Currency")}</small>
                    {Object.keys(d.rates).map((id, i) => (
                      <button
                        className="row rate"
                        key={id}
                        onClick={() => {
                          setCurrency(id);
                          close();
                        }}
                      >
                        <bdi>{id}</bdi>
                        {
                          [
                            t("دينار كويتي", "Kuwaiti dinar"),
                            t("دولار أمريكي", "US dollar"),
                            t("ريال سعودي", "Saudi riyal"),
                            t("درهم إماراتي", "UAE dirham"),
                            t("دينار بحريني", "Bahraini dinar"),
                          ][i]
                        }
                        {id === currency && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Picker>
            <a className="row land" href="tel:+96522250177">
              <Phone size={16} />
              22250177
            </a>
            <a
              href={whatsapp(
                t(
                  "مرحباً سفريات سناء تورز، أود الاستفسار عن رحلة",
                  "Hello Sana Tours, I have a flight enquiry",
                ),
              )}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp 50284900"
              className="row wa"
            >
              <Whats />
              <span>50284900</span>
            </a>
            <button
              aria-label="Menu"
              className="hamb"
              onClick={() => toggle(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {page === "home" ? (
        <Home />
      ) : page === "results" ? (
        <Results />
      ) : page === "checkout" ? (
        <Checkout />
      ) : page === "success" ? (
        <Success />
      ) : (
        <Track />
      )}
      <footer className="noprint">
        <div className="wrap between">
          <Logo />
          <div>
            <strong>
              {t("سفريات سناء تورز", "SANA TOURS — TRAVEL & TOURISM")}
            </strong>
            <small>
              {t("دولة الكويت • نسخة عرض تجريبية", "Kuwait • Interactive demo")}
            </small>
          </div>
          <a className="row" href="tel:+96522250177">
            <Phone size={16} />
            <bdi>+965 22250177</bdi>
          </a>
          <a
            className="wa row"
            href={whatsapp(t("مرحباً سناء تورز", "Hello Sana Tours"))}
            target="_blank"
            rel="noreferrer"
          >
            <Whats />
            <bdi>+965 50284900</bdi>
          </a>
        </div>
      </footer>
    </>
  );
}
function Home() {
  const { t, d, price, en, find } = useApp(),
    Arrow = en ? ArrowRight : ArrowLeft;
  const [rail, slider] = useEmblaCarousel({
    direction: en ? "ltr" : "rtl",
    loop: d.deals.length > 4,
    align: "start",
    duration: 20,
  });
  const [quotes, Q] = useState<Record<string, number>>({});
  const key = JSON.stringify(d.pricing);
  useEffect(() => {
    let mounted = true;
    api<Record<string, number>>({ action: "deals", p: JSON.parse(key) })
      .then((v) => {
        if (mounted) Q(v);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [key]);
  function move(n: number) {
    if (!slider) return;
    if (n > 0)
      slider.canScrollNext() ? slider.scrollNext() : slider.scrollTo(0);
    else
      slider.canScrollPrev()
        ? slider.scrollPrev()
        : slider.scrollTo(slider.scrollSnapList().length - 1);
  }
  const deals = [
    [
      "BAH",
      t("ويكند البحرين", "Bahrain weekend"),
      t("عرض خاص", "Special offer"),
      99,
    ],
    [
      "KRK",
      t("كراكوف، بولندا", "Krakow, Poland"),
      t("4 أيام / 3 ليالٍ", "4 days / 3 nights"),
      175,
    ],
    [
      "TBS",
      t("جورجيا", "Georgia"),
      t("9 أيام / 8 ليالٍ", "9 days / 8 nights"),
      0,
    ],
    ["DXB", t("دبي", "Dubai"), t("طيران مباشر", "Nonstop"), 0],
    ["IST", t("إسطنبول", "Istanbul"), t("طيران مباشر", "Nonstop"), 0],
  ] as const;
  return (
    <main className="home">
      <section className="hero">
        <svg viewBox="0 0 600 300" aria-hidden="true">
          <g fill="none" stroke="white" strokeDasharray="5 6">
            <path d="M10 80 Q370 -65 630 197" />
            <path d="M0 260 Q370 325 650 12" />
          </g>
          <circle cx="210" cy="33" r="4" fill="white" />
        </svg>
        <div className="wrap">
          <div className="copy">
            <div className="row">
              <MapPin size={17} />
              {t("سفريات سناء تورز • الكويت", "Sana Tours • Kuwait")}
            </div>
            <h1>
              {t("احجز رحلتك بسعر واضح", "One fare for your flight")}
              <br />
              {t("يشمل وزن أمتعتك", "and your bags")}
            </h1>
          </div>
        </div>
      </section>
      <div className="wrap float">
        <Search />
      </div>
      {d.deals.length > 0 && (
        <section className="wrap offers" id="deals">
          <div className="between">
            <div>
              <h2>{t("عروض سناء تورز المختارة", "Sana Tours picks")}</h2>
            </div>
            <div
              className="row"
              style={{ visibility: d.deals.length < 2 ? "hidden" : "visible" }}
            >
              <button
                className="icon"
                aria-label="Previous"
                onClick={() => move(-1)}
              >
                {en ? <ArrowLeft /> : <ArrowRight />}
              </button>
              <button
                aria-label="Next"
                className="icon"
                onClick={() => move(1)}
              >
                <Arrow />
              </button>
            </div>
          </div>
          <div className="rail" ref={rail}>
            <div className="slides" id="rail">
              {deals
                .filter(([id]) => d.deals.includes(id))
                .map(([id, title, tag, n]) => (
                  <button
                    key={id}
                    className={"deal " + id}
                    onClick={() => {
                      const q = queryFor(id);
                      q.bags = q.direct = ["IST", "DXB"].includes(id);
                      find(q);
                    }}
                  >
                    <img
                      src={"/" + id + ".jpg"}
                      alt=""
                      width={560}
                      height={350}
                      loading="lazy"
                    />
                    <span className="tag">{tag}</span>
                    <div className="deal-info">
                      <div className="between">
                        <h3>{title}</h3>
                        <Arrow size={20} />
                      </div>
                      <div className="between">
                        <span>
                          {t("من ", "From ")}
                          <b>
                            {quotes[id] || n ? price(quotes[id] || n) : "…"}
                          </b>
                        </span>
                        <span className="deema-tag">
                          deema <bdi>×5</bdi>
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </section>
      )}
      <div className="trust wrap">
        {[BriefcaseBusiness, WalletCards, Headset, ShieldCheck].map(
          (Icon, i) => (
            <div className="row" key={i}>
              <Icon />
              {
                [
                  t("أسعار واضحة تشمل الأمتعة", "Clear baggage pricing"),
                  t("تقسيط على 5 دفعات عبر ديما", "5 payments via Deema"),
                  t(
                    "متابعة مباشرة من فريقنا بالكويت",
                    "Local support in Kuwait",
                  ),
                  t("تتبع لحظي لحالة تذكرتك", "Live ticket tracking"),
                ][i]
              }
            </div>
          ),
        )}
      </div>
    </main>
  );
}
