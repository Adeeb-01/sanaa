export type Counts = [number, number, number];
export type Leg = { from: string; to: string; date: string };
export type Query = {
  legs: Leg[];
  trip: number;
  weight?: number;
  counts: Counts;
  cabin: number;
  direct: boolean;
  bags: boolean;
};
export type Segment = Leg & {
  no: string;
  aircraft: string;
  depart: string;
  arrive: string;
  minutes: number;
  wait: number;
  day: number;
};
export type FareFamily = { weight: number; total: number; parts: Counts };
export type UnifiedFlightOffer = {
  id: string;
  airline: string;
  legs: Segment[][];
  minutes: number;
  stops: number;
  fares: FareFamily[];
  unknown: boolean;
};
export type MarkupRule = {
  id: string;
  airline: string;
  dest: string;
  weight: number;
  value: number;
  active: boolean;
};
export type Pricing = {
  mode: number;
  values: Counts;
  min: number;
  max: number;
  rules: MarkupRule[];
};
export type Passenger = {
  name: string;
  passport: string;
  expiry: string;
  nationality: string;
  doc?: string;
};
export type Booking = {
  ref: string;
  created: string;
  query: Query;
  offer: UnifiedFlightOffer;
  fare: FareFamily;
  passengers: Passenger[];
  phone: string;
  email: string;
  payment: number;
  status: number;
  owner: string;
  pnr: string;
  notes: string;
  ticket?: string;
  receipt?: string;
  currency: string;
  rate: number;
  issued?: string;
};
export type AuditLog = { date: string; role: string; ar: string; en: string };
export type Config = { reveal: boolean; required: boolean; auto: boolean };
export type Data = {
  pricing: Pricing;
  rates: Record<string, number>;
  settings: Config;
  bookings: Booking[];
  audit: AuditLog[];
  deals: string[];
  searches: { to: string; weight: number }[];
};
export type Role = "client" | "agent" | "admin";
export type Page =
  | "home"
  | "results"
  | "checkout"
  | "success"
  | "track"
  | "orders"
  | "overview"
  | "pricing"
  | "rates"
  | "settings"
  | "content";
export type Lang = (ar: string, en: string) => string;
