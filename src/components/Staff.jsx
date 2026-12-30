import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { U, statusOf } from "../utils.js";
import { Desk } from "./Manage.jsx";

// Attendance is kept in this browser only. A real salon needs a backend.
const KEY = "salonbookAttendance";
const readAttendance = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const time = iso => iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "-";
const worked = r => {
  if (!r.out) return "-";
  const mins = Math.round((new Date(r.out) - new Date(r.in)) / 60000);
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

function Records({ rows, showName }) {
  if (!rows.length) return <p>No attendance recorded yet.</p>;
  return (
    <div className="att-scroll">
      <table className="att-table">
        <thead><tr>{showName && <th>Stylist</th>}<th>Date</th><th>Check-in</th><th>Check-out</th><th>Hours</th></tr></thead>
        <tbody>
          {[...rows].reverse().map(r => (
            <tr key={r.name + r.date}>
              {showName && <td>{r.name}</td>}
              <td>{U.prettyDate(r.date)}</td><td>{time(r.in)}</td><td>{time(r.out)}</td><td>{worked(r)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StylistDesk() {
  const { user, bookings, updateBooking } = useApp();
  const [rows, setRows] = useState(readAttendance);
  const today = U.todayISO();
  const mine = rows.filter(r => r.name === user.name);
  const now = mine.find(r => r.date === today);
  const save = change => {
    const next = change(readAttendance());
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
    setRows(next);
  };
  const checkIn = () => save(all => [...all, { name: user.name, date: today, in: new Date().toISOString() }]);
  const checkOut = () => save(all => all.map(r => r.name === user.name && r.date === today ? { ...r, out: new Date().toISOString() } : r));
  const jobs = bookings.filter(b => b.stylist === user.name && b.status !== "cancelled")
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <>
      <section className="staff-box">
        <h2>Today's attendance</h2>
        <p>{U.prettyDate(today)}</p>
        <p>Check-in: <b>{time(now?.in)}</b><br />Check-out: <b>{time(now?.out)}</b></p>
        {!now && <button type="button" className="btn btn-gold" onClick={checkIn}>Check in</button>}
        {now && !now.out && <button type="button" className="btn btn-gold" onClick={checkOut}>Check out</button>}
        {now?.out && <p>Done for today.</p>}
      </section>
      <section className="staff-box">
        <h2>My attendance</h2>
        <Records rows={mine} />
      </section>
      <section className="staff-box">
        <h2>My appointments</h2>
        {!jobs.length && <p>No appointments yet.</p>}
        {jobs.map(b => (
          <div className="desk-item" key={b.id}>
            <b>{b.name}: {b.service}</b>
            <span>{U.prettyDate(b.date)}, {U.prettyTime(b.time)} ({statusOf(b)})</span>
            {!b.checkedInAt && b.date === today && <button type="button" className="desk-btn" onClick={() => updateBooking(b.id, { checkedInAt: new Date().toISOString() })}>Customer arrived</button>}
            {b.checkedInAt && !b.completedAt && <button type="button" className="desk-btn" onClick={() => updateBooking(b.id, { completedAt: new Date().toISOString() })}>Mark service complete</button>}
          </div>
        ))}
      </section>
    </>
  );
}

export default function StaffPage() {
  const { user, logout } = useApp();
  const admin = user.role === "Admin";
  return (
    <main className="staff-page">
      <header className="staff-head">
        <h1>Enzo Salon: {admin ? "Admin" : user.name}</h1>
        <button type="button" className="btn btn-gold" onClick={logout}>Log out</button>
      </header>
      {admin ? (
        <>
          <section className="staff-box">
            <h2>Stylist attendance</h2>
            <Records rows={readAttendance()} showName />
          </section>
          <section className="staff-box"><Desk /></section>
        </>
      ) : <StylistDesk />}
    </main>
  );
}
