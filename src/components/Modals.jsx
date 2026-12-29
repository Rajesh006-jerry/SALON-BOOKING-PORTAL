import { useEffect, useRef, useState } from "react";
import { useApp } from "../AppContext.jsx";
import {
  COUNTRIES,
  DEFAULT_PANEL,
  SERVICE_INFO,
  TIMES,
  flag,
} from "../data.js";
import { minsOf, slotsFor } from "../salon.js";
import { Feedback, Reschedule } from "./Manage.jsx";
import {
  U,
  checkCoupon,
  defaultCountryCode,
  statusOf,
  store,
  validateField,
} from "../utils.js";

const SORTED_COUNTRIES = [...COUNTRIES].sort((a, b) =>
  a[0] === "IN" ? -1 : b[0] === "IN" ? 1 : a[2].localeCompare(b[2]),
);

/** Native <dialog> controlled by the app-level `modal` state. */
function Modal({ name, className = "", children }) {
  const { modal, closeModal } = useApp();
  const ref = useRef(null);
  const open = modal === name;

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`.trim()}
      onClose={() => closeModal(name)} // Esc key
      onClick={(e) => {
        if (e.target === ref.current) closeModal(name);
      }} // click on backdrop
    >
      {children}
    </dialog>
  );
}

const CloseButton = ({ name }) => {
  const { closeModal } = useApp();
  return (
    <button
      className="modal-close"
      aria-label="Close"
      type="button"
      onClick={() => closeModal(name)}
    >
      ×
    </button>
  );
};

/* ====================== BOOKING ====================== */
function Field({ id, label, error, hint, full, children }) {
  return (
    <div className={`bk-field ${full ? "full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error !== undefined && <span className="bk-error">{error}</span>}
      {hint && <span className="bk-hint">{hint}</span>}
    </div>
  );
}

function BookingBody({ service, salon }) {
  const { config, bookings, addBooking, openHistory, openBooking, showToast } =
    useApp();
  const initial = () => ({
    name: "",
    email: "",
    countryCode: defaultCountryCode(COUNTRIES),
    phone: "",
    service,
    stylist: "",
    date: "",
    visitType: "In-salon visit",
    details: "",
  });
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState(null); // applied coupon { code, label }
  const [couponMsg, setCouponMsg] = useState("");
  const mainRef = useRef(null),
    formRef = useRef(null),
    slotsRef = useRef(null);

  useEffect(() => {
    mainRef.current.scrollTop = 0;
  }, [done]);

  const applyCoupon = () => {
    const res = checkCoupon(couponInput, v.service, bookings);
    if (res.ok) {
      setCoupon({ code: res.code, label: res.label });
      setCouponInput(res.code);
      setCouponMsg("");
    } else {
      setCoupon(null);
      setCouponMsg(res.msg);
    }
  };
  const removeCoupon = () => {
    setCoupon(null);
    setCouponInput("");
    setCouponMsg("");
  };

  const set = (n, val) => {
    setV((p) => ({ ...p, [n]: val }));
    if (n === "service" || n === "stylist") {
      setTime("");
      setNote("");
    }
    if (n === "service" && coupon) {
      // a coupon only fits the service it was applied to
      const res = checkCoupon(coupon.code, val, bookings);
      if (!res.ok) {
        setCoupon(null);
        setCouponMsg(`${coupon.code} removed. ${res.msg}`);
      }
    }
    if (errors[n]) setErrors((e) => ({ ...e, [n]: validateField(n, val) }));
  };
  const blur = (n) => setErrors((e) => ({ ...e, [n]: validateField(n, v[n]) }));
  const bind = (n) => ({
    name: n,
    value: v[n],
    className: errors[n] ? "invalid" : undefined,
    onChange: (e) => set(n, e.target.value),
    onBlur: () => blur(n),
  });

  const clear = () => {
    setV(initial());
    setErrors({});
    setTime("");
    setNote("");
    removeCoupon();
  };

  const changeDate = (val) => {
    setV((p) => ({ ...p, date: val }));
    setErrors((e) => ({ ...e, date: validateField("date", val) }));
    setTime("");
    setNote("");
  };

  /* ---- time slots (derived) ---- */
  const today = U.todayISO(),
    now = new Date();
  let slots = [],
    hint = "Select a date to see available times.";
  if (v.date && v.date < today) hint = "Please choose today or a future date.";
  else if (v.date) {
    slots = slotsFor(config, bookings, {
      date: v.date,
      service: v.service,
      stylist: v.stylist,
      salon,
    });
    hint = slots.some((x) => !x.disabled)
      ? "Times shown in your local time. Unavailable slots are disabled."
      : "No times available. Try another date or stylist.";
  }
  if (time) hint = `Selected: ${U.prettyTime(time)}`;
  if (note) hint = note;

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    ["name", "email", "phone", "service", "date"].forEach((n) => {
      errs[n] = validateField(n, v[n]);
    });
    setErrors(errs);
    const first = Object.keys(errs).find((n) => errs[n]);
    if (first) {
      formRef.current.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    if (!time) {
      setNote("Please choose a time slot.");
      slotsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const slot = slotsFor(config, store.all(), {
      date: v.date,
      service: v.service,
      stylist: v.stylist,
      salon,
    }).find((x) => x.t === time);
    if (slot.disabled) {
      setNote("That slot was just taken — pick another.");
      setTime("");
      return;
    }
    if (coupon) {
      const res = checkCoupon(coupon.code, v.service, store.all());
      if (!res.ok) {
        setCoupon(null);
        setCouponMsg(res.msg);
        return;
      }
    }
    const cc = v.countryCode.trim();
    const booking = {
      id: U.uid(),
      ref: U.ref(),
      salon,
      name: v.name.trim(),
      email: v.email.trim().toLowerCase(),
      countryCode: cc,
      phone: `${cc} ${v.phone.trim()}`.trim(),
      service: v.service,
      stylist: slot.stylist,
      mins: minsOf(config, v.service),
      date: v.date,
      time,
      visitType: v.visitType,
      details: v.details.trim(),
      coupon: coupon ? `${coupon.code} (${coupon.label})` : "",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    addBooking(booking);
    setDone(booking);
    showToast(`Booked! Reference ${booking.ref}`);
  };

  const info = SERVICE_INFO[v.service] || DEFAULT_PANEL;

  return (
    <>
      <aside className="bk-info fade-swap" key={v.service || "__default__"}>
        <span className="bk-eyebrow">{info.eyebrow}</span>
        <h3>{info.title}</h3>
        <p>{info.description}</p>
        <ul className="bk-list">
          {info.points.map((p) => (
            <li key={p.title}>
              <span className="bk-check">✓</span>
              <span>
                <strong>{p.title}</strong>
                <br />
                {p.text}
              </span>
            </li>
          ))}
        </ul>
        <div className="bk-meta">
          ✉ rajeshs18022006@gmail.com
          <br />☎ +91 9025461022
          <br />
          <span>◷ Mon–Sun, 9:00 AM – 9:00 PM</span>
        </div>
        <div className="bk-hub">
          Every booking is saved to your history.
          <br />
          <button type="button" className="bk-link" onClick={openHistory}>
            View my bookings →
          </button>
        </div>
      </aside>

      <div className="bk-main" ref={mainRef}>
        <p className="eyebrow dark">SalonBook appointment</p>
        <h2>Appointment details</h2>
        <p className="modal-intro">Fields marked * are required.</p>

        {!done ? (
          <form ref={formRef} noValidate onSubmit={submit}>
            <div className="bk-grid">
              <Field id="bookingSalon" label="Salon" full>
                <input
                  id="bookingSalon"
                  name="salon"
                  type="text"
                  value={salon}
                  readOnly
                />
              </Field>
              <Field id="bkName" label="Full name *" error={errors.name}>
                <input
                  id="bkName"
                  {...bind("name")}
                  placeholder="e.g. Rajesh S"
                  autoComplete="name"
                />
              </Field>
              <Field id="bkEmail" label="Email address *" error={errors.email}>
                <input
                  id="bkEmail"
                  type="email"
                  {...bind("email")}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Field>
              <Field
                id="bkPhone"
                label="Contact number *"
                error={errors.phone}
                hint="Select your country code, then enter your number."
                full
              >
                <div className="bk-phone">
                  <div className="bk-cc">
                    <select
                      id="countryCode"
                      name="countryCode"
                      aria-label="Country code"
                      value={v.countryCode}
                      onChange={(e) => set("countryCode", e.target.value)}
                    >
                      {SORTED_COUNTRIES.map(([iso, code, name]) => (
                        <option key={iso} value={code}>
                          {flag(iso)} {code} {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    id="bkPhone"
                    type="tel"
                    maxLength={20}
                    {...bind("phone")}
                    autoComplete="tel-national"
                    placeholder="98765 43210"
                  />
                </div>
              </Field>
              <Field
                id="bookingService"
                label="Service *"
                error={errors.service}
                full
              >
                <select id="bookingService" {...bind("service")}>
                  <option value="">Select a service</option>
                  {config.services.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} ({s.mins} min, ₹{s.price})
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="bkStylist" label="Stylist" full>
                <select id="bkStylist" {...bind("stylist")}>
                  <option value="">Any available stylist</option>
                  {config.stylists.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}: {s.skill}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                id="bookingDate"
                label="Preferred date *"
                error={errors.date}
                hint="Open every day"
              >
                <input
                  id="bookingDate"
                  type="date"
                  min={today}
                  {...bind("date")}
                  onChange={(e) => changeDate(e.target.value)}
                />
              </Field>
              <Field id="visitType" label="Visit type *">
                <select
                  id="visitType"
                  name="visitType"
                  value={v.visitType}
                  onChange={(e) => set("visitType", e.target.value)}
                >
                  <option>In-salon visit</option>
                  <option>Home service</option>
                  <option>Video consultation</option>
                </select>
              </Field>
              <div className="bk-field full">
                <label id="slotsLabel">Available time *</label>
                <div
                  className="bk-slots"
                  ref={slotsRef}
                  role="group"
                  aria-labelledby="slotsLabel"
                >
                  {slots.map(({ t, disabled, taken }) => (
                    <button
                      key={t}
                      type="button"
                      disabled={disabled}
                      className={`bk-slot ${taken ? "is-booked" : ""} ${time === t ? "selected" : ""}`.trim()}
                      title={taken ? "Already booked" : undefined}
                      aria-label={
                        taken
                          ? `${U.prettyTime(t)} — already booked`
                          : undefined
                      }
                      onClick={() => {
                        setTime(t);
                        setNote("");
                      }}
                    >
                      {U.prettyTime(t)}
                    </button>
                  ))}
                </div>
                <span className="bk-hint">{hint}</span>
              </div>
              <div className="bk-field full">
                <label htmlFor="bkCoupon">Coupon code (optional)</label>
                <div className="bk-coupon">
                  <input
                    id="bkCoupon"
                    name="coupon"
                    value={couponInput}
                    placeholder="Paste your coupon code"
                    autoComplete="off"
                    disabled={!!coupon}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyCoupon();
                      }
                    }}
                  />
                  {coupon ? (
                    <button
                      type="button"
                      className="btn bk-clear bk-apply"
                      onClick={removeCoupon}
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-gold bk-apply"
                      onClick={applyCoupon}
                    >
                      Apply
                    </button>
                  )}
                </div>
                {coupon && (
                  <span className="bk-coupon-ok">
                    ✓ {coupon.code} applied — {coupon.label} on {v.service}
                  </span>
                )}
                {couponMsg && <span className="bk-error">{couponMsg}</span>}
              </div>
              <Field id="bkDetails" label="Style notes (optional)" full>
                <textarea
                  id="bkDetails"
                  name="details"
                  maxLength={600}
                  value={v.details}
                  onChange={(e) => set("details", e.target.value)}
                  placeholder="Tell us the look you want, your stylist preference, allergies…"
                />
              </Field>
            </div>
            <div className="bk-submit">
              <button className="btn btn-gold" type="submit">
                Confirm appointment →
              </button>
              <button className="btn bk-clear" type="button" onClick={clear}>
                Clear form
              </button>
            </div>
            <p className="bk-notice">
              Bookings are stored in this browser. Open{" "}
              <button
                type="button"
                className="bk-link dark"
                onClick={openHistory}
              >
                My Bookings
              </button>{" "}
              to view or cancel them.
            </p>
          </form>
        ) : (
          <div className="bk-confirm" role="status" aria-live="polite">
            <div className="bk-tick" aria-hidden="true">
              ✓
            </div>
            <h3>Appointment confirmed!</h3>
            <p>
              {done.name}, your {done.service} appointment is saved. We'll
              contact you at {done.phone}.
            </p>
            <dl className="bk-summary">
              {[
                ["Reference", done.ref],
                ["Salon", done.salon],
                ["Service", done.service],
                ["Date", U.prettyDate(done.date)],
                ["Time", U.prettyTime(done.time)],
                ["Visit type", done.visitType],
                ...(done.coupon ? [["Coupon", done.coupon]] : []),
              ].map(([k, val]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
            <div className="bk-confirm-actions">
              <button
                className="btn btn-gold"
                type="button"
                onClick={openHistory}
              >
                View my bookings
              </button>
              <button
                className="btn bk-clear"
                type="button"
                onClick={() => openBooking("", salon)}
              >
                Book another
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export function BookingModal() {
  const { bookingCtx } = useApp();
  return (
    <Modal name="booking" className="bk-modal">
      <div className="modal-card bk-card">
        <CloseButton name="booking" />
        {/* key remounts the form (fresh state) every time openBooking() is called */}
        <BookingBody
          key={bookingCtx.key}
          service={bookingCtx.service}
          salon={bookingCtx.salon}
        />
      </div>
    </Modal>
  );
}

/* ====================== HISTORY ====================== */
export function HistoryModal() {
  const {
    openDesk,
    bookings,
    cancelBooking,
    clearBookings,
    openBooking,
    showToast,
  } = useApp();
  const upcoming = bookings.filter((b) => statusOf(b) === "upcoming").length;
  const sorted = [...bookings].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  return (
    <Modal name="history" className="hist-modal">
      <div className="modal-card">
        <CloseButton name="history" />
        <p className="eyebrow dark">Your schedule</p>
        <h2>My Bookings</h2>
        <p className="modal-intro">
          {bookings.length
            ? `${bookings.length} booking${bookings.length > 1 ? "s" : ""} · ${upcoming} upcoming. Saved in this browser.`
            : "Appointments saved in this browser."}
        </p>
        <div className="hist-list">
          {!bookings.length ? (
            <div className="hist-empty">
              <span>✂</span>
              <p>
                No bookings yet.
                <br />
                Reserve your first appointment and it will show up here.
              </p>
            </div>
          ) : (
            sorted.map((b) => {
              const st = statusOf(b);
              return (
                <article className="hist-item" key={b.id}>
                  <div className="hist-body">
                    <h4>
                      {b.service} <small>#{b.ref || ""}</small>
                    </h4>
                    <p className="hist-salon">⌖ {b.salon}</p>
                    <div className="hist-meta">
                      <span className="hpill">{U.prettyDate(b.date)}</span>
                      <span className="hpill">{U.prettyTime(b.time)}</span>
                      <span className="hpill">
                        {b.visitType || "In-salon visit"}
                      </span>
                      {b.coupon && <span className="hpill">🏷 {b.coupon}</span>}
                      <span className={`hpill st-${st}`}>{st}</span>
                    </div>
                    <p className="hist-who">
                      Booked by {b.name} · {b.email}
                      {b.phone ? ` · ${b.phone}` : ""}
                    </p>
                    {b.details && <p className="hist-note">“{b.details}”</p>}
                    {st === "upcoming" && <Reschedule b={b} />}
                    {st === "completed" && <Feedback b={b} />}
                  </div>
                  {st === "upcoming" && (
                    <button
                      className="hist-cancel"
                      type="button"
                      onClick={() => {
                        if (
                          !confirm(
                            "Cancel this appointment? The time slot will become available again.",
                          )
                        )
                          return;
                        cancelBooking(b.id);
                        showToast("Appointment cancelled");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </article>
              );
            })
          )}
        </div>
        <div className="hist-foot">
          <button
            className="btn btn-gold"
            type="button"
            onClick={() => openBooking()}
          >
            New booking →
          </button>
          <button className="desk-btn" type="button" onClick={openDesk}>
            Salon desk
          </button>
          <button
            className="hist-clear"
            type="button"
            hidden={!bookings.length}
            onClick={() => {
              if (
                confirm(
                  "Delete your entire booking history? All booked time slots will become available again.",
                )
              )
                clearBookings();
            }}
          >
            Clear history
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ====================== PARTNER ====================== */
export function PartnerModal() {
  const [msg, setMsg] = useState("");
  return (
    <Modal name="partner">
      <form
        className="modal-card"
        onSubmit={(e) => {
          e.preventDefault();
          setMsg(
            "Thank you! Your partnership details are captured in this demo. Connect a backend to receive enquiries.",
          );
          e.currentTarget.reset();
        }}
      >
        <CloseButton name="partner" />
        <p className="eyebrow dark">Partner with SalonBook</p>
        <h2>Grow With Us</h2>
        <label>
          Salon name
          <input name="salon" placeholder="Your salon name" required />
        </label>
        <label>
          Contact person
          <input name="contact" placeholder="Your name" required />
        </label>
        <label>
          Phone or email
          <input name="details" placeholder="How can we reach you?" required />
        </label>
        <button className="btn btn-gold full-btn" type="submit">
          Send Partnership Request →
        </button>
        <p className="form-note" role="status">
          {msg}
        </p>
      </form>
    </Modal>
  );
}

export function DeskModal({ children }) {
  return (
    <Modal name="desk" className="hist-modal">
      <div className="modal-card">
        <CloseButton name="desk" />
        <h2>Salon desk</h2>
        {children}
      </div>
    </Modal>
  );
}
