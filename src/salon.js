import { BLOCK_PER_SALON, U } from "./utils.js";
import { TIMES } from "./data.js";

const KEY = "salonbookConfig3";
const S = (name, mins, price) => ({ name, mins, price });
const T = (name, gender, skill, exp, rating, does) => ({ name, gender, skill, exp, rating, does, photo: "", start: "09:00", end: "21:00", off: -1 });
export const DEFAULTS = {
  // sample durations and prices, editable in the salon desk
  services: [
    S("Haircuts & Styling", 45, 500),
    S("Beard Grooming", 30, 250),
    S("Hair Coloring", 120, 2000),
    S("Skincare & Facials", 60, 1200),
    S("Head Spa", 60, 900),
    S("Grooming Packages", 120, 1800),
    S("Bridal & Party Makeup", 180, 6000),
    S("Nails & Spa", 60, 800),
    S("Hair Spa & Treatments", 90, 1500),
    S("Other / Not sure yet", 60, 500),
  ],
  stylists: [
    T("Arjun", "Male", "Haircuts and styling", 8, 4.9, "Hair|Other"),
    T("Karthik", "Male", "Beard and grooming", 6, 4.8, "Beard|Groom|Hair"),
    T("Vikram", "Male", "Skincare and spa", 5, 4.7, "Skin|Spa|Groom|Nails|Other"),
    T("Rahul", "Male", "Colour and party looks", 7, 4.8, "Hair|Color|Bridal"),
    T("Anu", "Female", "Cuts and colour", 9, 4.9, "."),
    T("Meena", "Female", "Skin, spa and bridal", 10, 4.9, "."),
    T("Divya", "Female", "Nails and makeup", 4, 4.7, "."),
  ],
};
export const loadConfig = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || DEFAULTS;
  } catch {
    return DEFAULTS;
  }
};
export const saveConfig = (c) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
};

const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const minsOf = (cfg, name) =>
  cfg.services.find((s) => s.name === name)?.mins || 60;

/** Time slots for a date, respecting service length, stylist shifts and existing bookings. */
export function slotsFor(cfg, list, { date, service, stylist, salon, skipId }) {
  const len = minsOf(cfg, service),
    day = new Date(`${date}T12:00:00`).getDay();
  return TIMES.map((t) => {
    const a = toMin(t),
      b = a + len;
    const free = cfg.stylists.find(
      (s) =>
        (!stylist || s.name === stylist) &&
        s.off !== day &&
        a >= toMin(s.start) &&
        b <= toMin(s.end),
    );
    const taken = list.some(
      (x) =>
        x.id !== skipId &&
        x.status !== "cancelled" &&
        x.date === date &&
        (!BLOCK_PER_SALON || x.salon === salon) &&
        a < toMin(x.time) + (x.mins || minsOf(cfg, x.service)) &&
        toMin(x.time) < b,
    );
    const passed =
      date < U.todayISO() || new Date(`${date}T${t}:00`) <= new Date();
    return {
      t,
      taken,
      stylist: free?.name,
      disabled: taken || passed || !free,
    };
  });
}
