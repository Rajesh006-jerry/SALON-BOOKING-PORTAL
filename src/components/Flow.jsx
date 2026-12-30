import loginBg from "../assets/login-photo.jpg";
import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { slotsFor } from "../salon.js";
import { U, statusOf } from "../utils.js";
import { Modal, CloseButton } from "./Modals.jsx";
import { CustomerLogin } from "./Extra.jsx";

const byGender = (cfg, g, service) => cfg.stylists.filter(s => (!g || s.gender === g) && (!service || new RegExp(s.does).test(service)));
const Avatar = ({ s }) => s.photo ? <img className="ava" src={s.photo} alt={s.name} /> : <span className="ava" aria-hidden="true">{s.name[0]}</span>;
const Card = ({ s, label, onClick, on }) => (
  <article className={`sty-card ${on ? "on" : ""}`}>
    <Avatar s={s} />
    <h3>{s.name}</h3>
    <p>{s.skill}</p>
    <p>{s.exp} years, {s.rating} ★</p>
    <button type="button" className="btn btn-gold" aria-pressed={on} onClick={onClick}>{label}</button>
  </article>
);

export function Finder() {
  const { config, openPicker } = useApp();
  const [name, setName] = useState("");
  return (
    <div className="finder">
      <b>Find Your Stylist</b>
      <select aria-label="Stylist" value={name} onChange={e => setName(e.target.value)}>
        <option value="">Choose a stylist</option>
        {config.stylists.map(s => <option key={s.name} value={s.name}>{s.name}: {s.skill}</option>)}
      </select>
      <button type="button" className="btn btn-gold" disabled={!name} onClick={() => openPicker("", name)}>Pick a Time</button>
    </div>
  );
}

export function Team() {
  const { config, openPicker } = useApp();
  return (
    <section className="section container" id="stylists">
      <h2 className="team-title">Meet Our Expert Stylists</h2>
      <div className="sty-grid">{config.stylists.map(s => <Card key={s.name} s={s} label="Book Now" onClick={() => openPicker("", s.name)} />)}</div>
    </section>
  );
}

function PickerBody({ start }) {
  const { config, bookings, openBooking } = useApp();
  const preset = config.stylists.find(s => s.name === start.stylist);
  const [service, setService] = useState(start.service);
  const gender = start.gender || preset?.gender || "";
  const [stylist, setStylist] = useState(start.stylist);
  const [date, setDate] = useState(U.todayISO());
  const [time, setTime] = useState("");
  const offered = config.services.filter(x => !preset || new RegExp(preset.does).test(x.name));
  const list = service ? byGender(config, gender, service) : [];
  const slots = stylist && service && date ? slotsFor(config, bookings, { date, service, stylist, salon: "Any top-rated salon" }) : [];
  return (
    <>
      <h2>{service || "Choose a service"}</h2>
      <select aria-label="Service" value={service} onChange={e => { setService(e.target.value); setTime(""); if (!preset) setStylist(""); }}>
        <option value="">Select a service</option>
        {offered.map(x => <option key={x.name}>{x.name}</option>)}
      </select>
      {service && !list.length && <p>No stylist offers this service.</p>}
      <div className="sty-grid">{list.map(s => <Card key={s.name} s={s} on={stylist === s.name} label={stylist === s.name ? "Selected" : "Select"} onClick={() => { setStylist(s.name); setTime(""); }} />)}</div>
      {stylist && service && (
        <>
          <input type="date" aria-label="Appointment date" min={U.todayISO()} value={date} onChange={e => { setDate(e.target.value); setTime(""); }} />
          <div className="bk-slots">{slots.map(s => <button type="button" key={s.t} disabled={s.disabled} className={`bk-slot ${time === s.t ? "selected" : ""}`} onClick={() => setTime(s.t)}>{U.prettyTime(s.t)}</button>)}</div>
          {!slots.some(s => !s.disabled) && <p>No free times on this date. Choose another date.</p>}
          <button type="button" className="btn btn-gold" disabled={!time} onClick={() => openBooking(service, undefined, { stylist, date, time })}>Continue to confirm</button>
        </>
      )}
    </>
  );
}

export function Picker() {
  const { pick } = useApp();
  return <Modal name="pick" className="hist-modal"><div className="modal-card"><CloseButton name="pick" /><PickerBody key={pick.key} start={pick} /></div></Modal>;
}

// Demo sign-in only: a PIN checked in the browser is not real security.
export function LoginPage({ stylists, onLogin }) {
  const [role, setRole] = useState("Customer");
  const [who, setWho] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const signIn = e => {
    e.preventDefault();
    if (pin !== "1234" || (role === "Stylist" && !who)) return setError(role === "Stylist" ? "Choose your name and enter the correct PIN." : "Enter the correct PIN.");
    onLogin({ role, name: role === "Stylist" ? who : "Admin" });
  };
  return (
    <main className="login-page" style={{ "--login-bg": `url(${loginBg})` }}>
      <div className="login-words" role="img" aria-label="Enzo Salon." />
      <div className="login-side">
      <div className="modal-card login-card">
        <h1>Welcome</h1>
        <p>{role} login for Enzo Salon</p>
        <div className="seg">{["Customer", "Stylist", "Admin"].map(r => <button type="button" key={r} aria-pressed={role === r} onClick={() => { setRole(r); setError(""); }}>{r}</button>)}</div>
        {role === "Customer" ? <CustomerLogin onLogin={onLogin} /> : <form onSubmit={signIn}>
          {role === "Stylist" && <select aria-label="Your name" value={who} onChange={e => setWho(e.target.value)}><option value="">Your name</option>{stylists.map(s => <option key={s.name}>{s.name}</option>)}</select>}
          <input type="password" aria-label="PIN" placeholder="PIN (demo: 1234)" value={pin} onChange={e => setPin(e.target.value)} />
          {error && <p role="alert">{error}</p>}
          <button className="btn btn-gold full-btn">Sign in</button>
        </form>}
      </div>
      </div>
    </main>
  );
}

export function Account() {
  const { bookings, openBooking, user, logout } = useApp();
  const mine = bookings.filter(b => b.email === user.email);
  return (
    <Modal name="login" className="hist-modal">
      <div className="modal-card">
        <CloseButton name="login" />
        <h2>Signed in as {user.name}</h2>
        <button type="button" className="desk-btn" onClick={logout}>Log out</button>
        {mine.length ? mine.map(b => (
          <div className="desk-item" key={b.id}>
            <b>{b.service} with {b.stylist}</b>
            <span>{U.prettyDate(b.date)}, {U.prettyTime(b.time)} ({statusOf(b)})</span>
          </div>
        )) : <p>No appointments yet.</p>}
        <button type="button" className="btn btn-gold" onClick={() => openBooking()}>Book an appointment</button>
      </div>
    </Modal>
  );
}
