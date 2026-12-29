import { COUPONS } from "./data.js";

export const STORE_KEY = "salonbookBookings";
// false: a booked date+time is blocked for every salon (you can't be in two chairs at once)
export const BLOCK_PER_SALON = false;

export const store = {
  all() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    } catch {
      return [];
    }
  },
  save(list) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
  },
};

export const U = {
  uid: () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now() + Math.random().toString(36).slice(2, 8),
  ref: () => "SB" + Math.random().toString(36).slice(2, 8).toUpperCase(),
  prettyTime(t) {
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
  },
  prettyDate(d) {
    return new Date(`${d}T12:00:00`).toLocaleDateString(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  },
  todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  },
};

export const statusOf = (b) =>
  b.status === "cancelled"
    ? "cancelled"
    : b.completedAt
      ? "completed"
      : b.checkedInAt
        ? "checked in"
        : new Date(`${b.date}T${b.time}:00`) < new Date()
          ? "past"
          : "upcoming";

export const isTaken = (list, date, time, salon) =>
  list.some(
    (b) =>
      b.status !== "cancelled" &&
      b.date === date &&
      b.time === time &&
      (!BLOCK_PER_SALON || b.salon === salon),
  );

export const hasActiveBooking = (list) =>
  list.some((b) => b.status !== "cancelled");
export const joinList = (a) =>
  a.length < 2
    ? a.join("")
    : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/** Returns { ok, msg, label }. A coupon only works for the services it lists. */
export function checkCoupon(raw, service, list) {
  const code = (raw || "").trim().toUpperCase();
  if (!code) return { ok: false, msg: "Enter a coupon code." };
  const c = COUPONS[code];
  if (!c) return { ok: false, msg: "Invalid coupon code." };
  if (!service)
    return {
      ok: false,
      msg: "Select a service first — each coupon works only for specific services.",
    };
  if (c.newOnly && hasActiveBooking(list))
    return { ok: false, msg: `${code} is only for new customers.` };
  if (!c.services.includes(service))
    return {
      ok: false,
      msg: `${code} is valid only for ${joinList(c.services)}.`,
    };
  return { ok: true, code, label: c.label };
}

export function defaultCountryCode(countries) {
  const region = (
    (navigator.language || "en-IN").split("-")[1] || "IN"
  ).toUpperCase();
  return (countries.find((c) => c[0] === region) ||
    countries.find((c) => c[0] === "IN"))[1];
}

export function validateField(name, raw) {
  const v = (raw ?? "").trim();
  if (["name", "email", "phone", "service", "date"].includes(name) && !v)
    return "This field is required.";
  if (name === "name" && v.length < 2) return "Enter your full name.";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
    return "Enter a valid email.";
  if (name === "phone") {
    const digits = v.replace(/\D/g, "");
    if (!/^[\d\s()-]+$/.test(v))
      return "Only numbers, spaces, and ( ) - are allowed.";
    if (digits.length < 6 || digits.length > 15)
      return "Enter a valid phone number (6–15 digits).";
  }
  if (name === "date" && v < U.todayISO())
    return "Please choose today or a future date.";
  return "";
}
