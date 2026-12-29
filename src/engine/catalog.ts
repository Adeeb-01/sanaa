import type { Lang, Query } from "../types/flight";
export const cities: Record<string, string[]> = {
  KWI: ["الكويت", "Kuwait", "مطار الكويت الدولي"],
  DXB: ["دبي", "Dubai", "دبى"],
  BAH: ["البحرين", "Bahrain", "المنامة Manama"],
  KRK: ["كراكوف", "Krakow", "بولندا Poland"],
  TBS: ["تبليسي", "Tbilisi", "جورجيا Georgia غوداوري"],
  IST: ["إسطنبول", "Istanbul", "اسطنبول تركيا Turkey"],
  RUH: ["الرياض", "Riyadh", "السعودية"],
  JED: ["جدة", "Jeddah", "السعودية"],
  DOH: ["الدوحة", "Doha", "قطر Qatar"],
  CAI: ["القاهرة", "Cairo", "مصر Egypt"],
  LHR: ["لندن", "London", "Heathrow بريطانيا هيثرو"],
};
export const airlines: Record<string, string[]> = {
  KU: ["الخطوط الكويتية", "Kuwait Airways", "#134785"],
  J9: ["طيران الجزيرة", "Jazeera Airways", "#006eb0"],
  GF: ["طيران الخليج", "Gulf Air", "#8d672a"],
  EK: ["طيران الإمارات", "Emirates", "#b91c22"],
  FZ: ["فلاي دبي", "flydubai", "#0069b3"],
  QR: ["الخطوط القطرية", "Qatar Airways", "#711742"],
  TK: ["الخطوط التركية", "Turkish Airlines", "#cc1720"],
  SV: ["الخطوط السعودية", "Saudia", "#157052"],
  W6: ["ويز إير", "Wizz Air", "#b41578"],
};
export const city = (id: string, t: Lang) => t(cities[id][0], cities[id][1]);
export const carrier = (id: string, t: Lang) =>
  t(airlines[id][0], airlines[id][1]);
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + 86400000 * n).toISOString().slice(0, 10);
export const today = () =>
  new Date(Date.now() + 10800000).toISOString().slice(0, 10);
export const dateText = (s: string, t: Lang, day = false) =>
  new Intl.DateTimeFormat(t("ar-KW", "en-GB") + "-u-nu-latn", {
    day: "numeric",
    month: "short",
    weekday: day ? "short" : undefined,
    timeZone: "UTC",
  }).format(new Date(s));
export const duration = (m: number, t: Lang) =>
  Math.floor(m / 60) + t(" س ", "h ") + (m % 60 ? (m % 60) + t(" د", "m") : "");
export const names = (t: Lang) => [
  t("بالغ", "Adult"),
  t("طفل", "Child"),
  t("رضيع", "Infant"),
];
export const cabins = (t: Lang) => [
  t("سياحية", "Economy"),
  t("رجال أعمال", "Business"),
  t("أولى", "First"),
];
export const families = (t: Lang) => [
  t("خفيفة", "Light"),
  t("عادية", "Standard"),
  t("مرنة", "Flex"),
];
export const statuses = (t: Lang) => [
  t("جديد", "New"),
  t("قيد المراجعة", "In review"),
  t("بانتظار الدفع", "Awaiting payment"),
  t("تم الإصدار", "Ticketed"),
  t("ملغي", "Cancelled"),
];
export const weights = (t: Lang) => [
  t("الكل", "All"),
  t("حقيبة يد 7 كغ", "7 kg cabin"),
  t("20 كغ فأكثر", "20 kg or more"),
  t("30 كغ فأكثر", "30 kg or more"),
];
export const payments = (t: Lang) => [
  t("ديما • 5 دفعات", "Deema • 5 payments"),
  t("رابط دفع كي نت", "KNET payment link"),
  t("تحويل بنكي", "Bank transfer"),
  t("الدفع في مكتب سناء تورز", "Pay at Sana Tours"),
];
export const deals = ["BAH", "KRK", "TBS", "DXB", "IST"];
export const queryFor = (to = "DXB"): Query => ({
  legs: [
    { from: "KWI", to, date: shift(today(), 14) },
    { from: to, to: "KWI", date: shift(today(), to === "TBS" ? 22 : 17) },
  ],
  trip: 0,
  counts: [1, 0, 0],
  cabin: 0,
  bags: false,
  direct: false,
});
export const sum = (c: number[]) => c.reduce((a, b) => a + b, 0);
export const money = (n: number, currency: string, rate: number, t: Lang) => {
  const value = Number(
    (n * rate).toFixed(["KWD", "BHD"].includes(currency) ? 3 : 2),
  );
  return (
    value.toLocaleString("en-US", { maximumFractionDigits: 3 }) +
    " " +
    (currency === "KWD" ? t("د.ك", "KWD") : currency)
  );
};
export const whatsapp = (message: string, phone = "50284900") =>
  "https://wa.me/965" + phone + "?text=" + encodeURIComponent(message);
