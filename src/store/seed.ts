import { search } from "../adapters/mockFlightAdapter";
import { queryFor, deals, today } from "../engine/catalog";
import type { Data, Booking } from "../types/flight";
export const initialData: Data = {
  pricing: {
    mode: 0,
    values: [5, 3, 1],
    min: 2,
    max: 25,
    rules: [
      {
        id: "one",
        dest: "IST",
        airline: "TK",
        weight: 30,
        value: 8,
        active: true,
      },
    ],
  },
  rates: { KWD: 1, USD: 3.26, SAR: 12.23, AED: 11.97, BHD: 1.23 },
  settings: { reveal: false, required: false, auto: false },
  bookings: [],
  audit: [],
  deals,
  searches: [],
};
export function seed(): Data {
  const bookings: Booking[] = ["DXB", "BAH", "TBS", "IST", "CAI", "LHR"].map(
    (to, i) => {
      const query = queryFor(to),
        status = [0, 1, 2, 3, 3, 4][i],
        offer = search(query, initialData.pricing)[0].offer;
      return {
        query,
        ref: "SN-2026-" + (1046 - i),
        created: new Date(Date.now() - i * 7200000).toISOString(),
        offer,
        fare: offer.fares[i % 3],
        currency: "KWD",
        rate: 1,
        phone: "5000000" + i,
        email: "demo" + i + "@example.com",
        passengers: [
          {
            name: [
              "NOUR ALI",
              "FAHAD SALEM",
              "SARA AHMAD",
              "OMAR KHALID",
              "HESSA ALI",
              "BADER SALEH",
            ][i],
            passport: "DEMO000" + i,
            expiry: "2031-02-01",
            nationality: "Kuwaiti",
          },
        ],
        payment: i % 4,
        status,
        owner: i ? "Maha" : "",
        pnr: status === 3 ? "KWX32" + i : "",
        issued: status === 3 ? today() : undefined,
        notes: "",
      };
    },
  );
  return {
    ...initialData,
    bookings,
    searches: [
      ...bookings.map((b) => ({
        to: b.query.legs[0].to,
        weight: b.fare.weight,
      })),
      ...[
        "DXB",
        "DXB",
        "DXB",
        "BAH",
        "IST",
        "IST",
        "DXB",
        "TBS",
        "KRK",
        "DOH",
        "DXB",
        "JED",
      ].map((to, i) => ({ to, weight: [20, 20, 30, 7][i % 4] })),
    ],
  };
}
