import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { slotsFor } from "../salon.js";
import { U, statusOf } from "../utils.js";

export function Reschedule({ b }) {
  const { bookings, config, updateBooking, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(b.date);
  const slots = date
    ? slotsFor(config, bookings, { ...b, date, skipId: b.id })
    : [];
  if (!open)
    return (
      <button type="button" className="desk-btn" onClick={() => setOpen(true)}>
        Reschedule
      </button>
    );
  return (
    <div className="desk-row">
      <input
        type="date"
        aria-label="New date"
        min={U.todayISO()}
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <select
        aria-label="New time"
        value=""
        onChange={(e) => {
          const slot = slots.find((s) => s.t === e.target.value);
          updateBooking(b.id, { date, time: slot.t, stylist: slot.stylist });
          setOpen(false);
          showToast("Appointment rescheduled");
        }}
      >
        <option value="" disabled>
          {slots.some((s) => !s.disabled) ? "Pick a new time" : "No free times"}
        </option>
        {slots
          .filter((s) => !s.disabled)
          .map((s) => (
            <option key={s.t} value={s.t}>
              {U.prettyTime(s.t)}
            </option>
          ))}
      </select>
      <button type="button" className="desk-btn" onClick={() => setOpen(false)}>
        Keep current time
      </button>
    </div>
  );
}

export function Feedback({ b }) {
  const { updateBooking, showToast } = useApp();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  if (b.feedback)
    return (
      <p className="hist-note">
        {"★".repeat(b.feedback.rating)} {b.feedback.text}
      </p>
    );
  return (
    <div className="desk-row">
      <select
        aria-label="Rating"
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
      >
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} stars
          </option>
        ))}
      </select>
      <input
        aria-label="Feedback"
        placeholder="How was your visit?"
        maxLength={300}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        type="button"
        className="desk-btn"
        onClick={() => {
          updateBooking(b.id, { feedback: { rating, text: text.trim() } });
          showToast("Feedback saved");
        }}
      >
        Send feedback
      </button>
    </div>
  );
}

function Bill({ b }) {
  const { config, updateBooking } = useApp();
  const price = config.services.find((s) => s.name === b.service)?.price || 0;
  const off = Number(b.coupon?.match(/(\d+)%/)?.[1] || 0);
  const [amount, setAmount] = useState(Math.round(price * (1 - off / 100)));
  const [method, setMethod] = useState("Cash");
  if (b.payment)
    return (
      <span>
        Paid ₹{b.payment.amount} by {b.payment.method}
      </span>
    );
  return (
    <div className="desk-row">
      <input
        type="number"
        min="0"
        aria-label="Bill amount in rupees"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <select
        aria-label="Payment method"
        value={method}
        onChange={(e) => setMethod(e.target.value)}
      >
        <option>Cash</option>
        <option>UPI</option>
        <option>Card</option>
      </select>
      <button
        type="button"
        className="desk-btn"
        disabled={amount === "" || amount < 0}
        onClick={() =>
          updateBooking(b.id, {
            payment: {
              amount: Number(amount),
              method,
              at: new Date().toISOString(),
            },
          })
        }
      >
        Record payment
      </button>
    </div>
  );
}

export function Desk() {
  const { bookings, config, setConfig, updateBooking } = useApp();
  const edit = (key, i, field, value) =>
    setConfig({
      ...config,
      [key]: config[key].map((x, j) =>
        j === i ? { ...x, [field]: value } : x,
      ),
    });
  const list = bookings
    .filter((b) => b.status !== "cancelled")
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <>
      <h3>Appointments</h3>
      {!list.length && <p>No appointments yet.</p>}
      {list.map((b) => (
        <div className="desk-item" key={b.id}>
          <b>
            {b.name}: {b.service}
          </b>
          <span>
            {U.prettyDate(b.date)}, {U.prettyTime(b.time)} ({statusOf(b)})
          </span>
          {!b.checkedInAt && b.date === U.todayISO() && (
            <button
              type="button"
              className="desk-btn"
              onClick={() =>
                updateBooking(b.id, { checkedInAt: new Date().toISOString() })
              }
            >
              Check in
            </button>
          )}
          {b.checkedInAt && !b.completedAt && (
            <button
              type="button"
              className="desk-btn"
              onClick={() =>
                updateBooking(b.id, { completedAt: new Date().toISOString() })
              }
            >
              Mark service complete
            </button>
          )}
          {b.completedAt && <Bill b={b} />}
        </div>
      ))}
      <h3>Services: minutes and price (₹)</h3>
      {config.services.map((s, i) => (
        <div className="desk-row" key={s.name}>
          <span>{s.name}</span>
          <input
            type="number"
            min="15"
            step="15"
            aria-label={`${s.name} minutes`}
            value={s.mins}
            onChange={(e) =>
              edit("services", i, "mins", Number(e.target.value))
            }
          />
          <input
            type="number"
            min="0"
            aria-label={`${s.name} price`}
            value={s.price}
            onChange={(e) =>
              edit("services", i, "price", Number(e.target.value))
            }
          />
        </div>
      ))}
      <h3>Stylists and shifts</h3>
      {config.stylists.map((s, i) => (
        <div className="desk-row" key={s.name}>
          <span>
            {s.name}, {s.skill}
          </span>
          <input
            type="time"
            aria-label={`${s.name} shift start`}
            value={s.start}
            onChange={(e) => edit("stylists", i, "start", e.target.value)}
          />
          <input
            type="time"
            aria-label={`${s.name} shift end`}
            value={s.end}
            onChange={(e) => edit("stylists", i, "end", e.target.value)}
          />
          <select
            aria-label={`${s.name} day off`}
            value={s.off}
            onChange={(e) => edit("stylists", i, "off", Number(e.target.value))}
          >
            {[
              "No day off",
              "Sunday off",
              "Monday off",
              "Tuesday off",
              "Wednesday off",
              "Thursday off",
              "Friday off",
              "Saturday off",
            ].map((d, n) => (
              <option key={d} value={n - 1}>
                {d}
              </option>
            ))}
          </select>
        </div>
      ))}
    </>
  );
}

export function CustomerReviews() {
  const { bookings } = useApp();
  const list = bookings.filter((b) => b.feedback);
  if (!list.length) return null;
  return (
    <section className="container">
      <h2>Feedback from visits</h2>
      {list.map((b) => (
        <p key={b.id}>
          {"★".repeat(b.feedback.rating)} {b.feedback.text} ({b.name},{" "}
          {b.service})
        </p>
      ))}
    </section>
  );
}
