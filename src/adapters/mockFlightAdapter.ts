import type {
  Leg,
  Query,
  UnifiedFlightOffer,
  Segment,
  Pricing,
} from "../types/flight";
import { shift } from "../engine/catalog";
import { priceFare, round } from "../engine/markupEngine";

// KWI outbound schedules, local departure, return base and baggage increments in KWD.
type Row = [
  string,
  string,
  string,
  string,
  number,
  number,
  number,
  string?,
  boolean?,
];
const rows: Row[] = [
  ["DXB", "J9", "165", "06:10", 46, 17, 34],
  ["DXB", "KU", "673", "09:20", 56, 5, 9],
  ["DXB", "FZ", "054", "23:20", 49, 16, 29],
  ["DXB", "EK", "856", "17:40", 65, 8, 15],
  ["DXB", "QR", "1077", "13:25", 53, 9, 15, "DOH"],
  ["DXB", "GF", "216", "04:05", 48, 0, 0, "BAH", true],
  ["DXB", "SV", "511", "12:15", 52, 17, 24, "RUH,DOH"],
  ["BAH", "GF", "214", "07:10", 94, 7, 12],
  ["TBS", "J9", "611", "08:50", 109, 15, 32],
  ["KRK", "W6", "214", "10:15", 170, 23, 39, "IST"],
  ["IST", "TK", "771", "06:45", 88, 11, 18],
  ["RUH", "SV", "513", "15:30", 52, 9, 15],
  ["JED", "SV", "501", "19:15", 69, 6, 14],
  ["DOH", "QR", "1071", "11:30", 47, 8, 14],
  ["CAI", "J9", "701", "21:15", 73, 11, 21],
  ["LHR", "KU", "101", "09:30", 210, 15, 32],
];
const geo: Record<string, number[]> = {
  KWI: [29, 48, 3],
  DXB: [25, 55, 4],
  BAH: [26, 50, 3],
  DOH: [25, 51, 3],
  RUH: [25, 47, 3],
  JED: [22, 39, 3],
  IST: [41, 29, 3],
  TBS: [42, 45, 4],
  KRK: [50, 20, 1],
  CAI: [30, 31, 2],
  LHR: [51, 0, 0],
};
const time = (min: number) =>
  [Math.floor(min / 60) % 24, min % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
function segments(leg: Leg, row: Row, index: number): Segment[] {
  const [, airline, no, departure, , , , via] = row;
  const stops =
    via && leg.from === "KWI" && leg.to === row[0]
      ? via.split(",")
      : via && leg.to === "KWI" && leg.from === row[0]
        ? via.split(",").reverse()
        : [];
  const path = [leg.from, ...stops, leg.to];
  let start = index
    ? 930 + (Number(no) % 16) * 25
    : Number(departure.slice(0, 2)) * 60 + Number(departure.slice(3));
  return path.slice(1).map((to, i) => {
    const from = path[i],
      a = geo[from],
      b = geo[to];
    const minutes =
      5 *
      Math.round(
        (35 +
          8.5 * Math.hypot(a[0] - b[0], 0.85 * (a[1] - b[1])) +
          (Number(no) % 4) * 5) /
          5,
      );
    const end = start + minutes + 60 * (b[2] - a[2]),
      wait = i < stops.length ? 75 + i * 25 : 0;
    const result = {
      from,
      to,
      no: airline + (Number(no) + index + i * 120),
      date: shift(leg.date, Math.floor(start / 1440)),
      aircraft:
        minutes > 300
          ? "Boeing 777-300ER"
          : ["EK", "FZ"].includes(airline)
            ? "Boeing 737 MAX 8"
            : "Airbus A320neo",
      depart: time(start),
      arrive: time(end),
      minutes,
      wait,
      day: Math.floor(end / 1440),
    };
    if (airline === "EK") result.aircraft = "Boeing 777-300ER";
    start = end + wait;
    return result;
  });
}
const base = (l: Leg) =>
  rows.find((r) => r[0] === (l.to === "KWI" ? l.from : l.to))!;
export function search(q: Query, p: Pricing, offset = 0) {
  const dest = q.legs[0].to;
  const options = rows.filter((r) => r[0] === base(q.legs[0])[0]);
  return options.map((row) => {
    const [route, airline, no, , , standard, flex, , unknown] = row;
    const legs = q.legs.map((l, i) =>
      segments({ ...l, date: shift(l.date, offset) }, row, i),
    );
    const stops = Math.max(...legs.map((l) => l.length - 1));
    const minutes = legs.flat().reduce((s, l) => s + l.minutes + l.wait, 0);
    const weekday = new Date(shift(q.legs[0].date, offset)).getUTCDay();
    const net =
      (q.trip === 2
        ? q.legs.reduce((s, l, i) => s + (i ? base(l)[4] : row[4]) * 0.6, 0)
        : row[4] * (q.trip === 1 ? 0.59 : 1)) + [0, 2, 1, 0, 3, 7, 5][weekday];
    const nets = (unknown ? [0] : [0, standard, flex]).map((n) =>
      round((net + n * (q.trip === 1 ? 0.6 : 1)) * [1, 2.1, 3.3][q.cabin]),
    );
    const fares = nets.map((amount, i) =>
      priceFare(amount, airline, dest, [0, 20, 30][i], q.counts, p),
    );
    const offer: UnifiedFlightOffer = {
      id: route + airline + no,
      airline,
      legs,
      minutes,
      stops,
      fares,
      unknown: !!unknown,
    };
    return { offer, nets };
  });
}
