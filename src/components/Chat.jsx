import { useState } from "react";
import { useApp } from "../AppContext.jsx";

const ASK = ["Prices", "Men stylists", "Women stylists", "Timings", "How do I book?"];

export default function Chat() {
  const { config, openBooking, openHistory } = useApp();
  const [log, setLog] = useState([{ me: false, text: "Hi! Ask me about services, prices, stylists, timings or bookings." }]);
  const [text, setText] = useState("");

  // rule-based answers from the salon's own data (no external AI service)
  const answer = q => {
    const t = q.toLowerCase();
    const svc = config.services.filter(s => s.name.toLowerCase().split(/\W+/).some(w => w.length > 3 && t.includes(w.slice(0, 5))));
    const names = g => config.stylists.filter(s => s.gender === g).map(s => `${s.name} (${s.skill})`).join(", ");
    if (/cancel|resched|my booking/.test(t)) return "Open My Bookings to reschedule or cancel an upcoming appointment.";
    if (/wom[ae]n|female|ladies/.test(t) && /stylist/.test(t)) return names("Female");
    if (/\bm[ae]n\b|\bmale/.test(t) && /stylist/.test(t)) return names("Male");
    if (/stylist/.test(t)) return `Men: ${names("Male")}. Women: ${names("Female")}.`;
    if (/time|timing|open|hour/.test(t)) return "Bookings are open 9 AM to 9 PM. Free slots depend on the service and stylist.";
    if (svc.length || /price|cost|service/.test(t)) return (svc.length ? svc : config.services).map(s => `${s.name}: ₹${s.price}, ${s.mins} min`).join("; ");
    if (/book|appointment/.test(t)) return "Tap a service under Popular Services, choose a stylist and time, then confirm.";
    return "I can help with services, prices, stylists, timings and bookings.";
  };
  const send = q => {
    if (!q.trim()) return;
    setLog(l => [...l, { me: true, text: q }, { me: false, text: answer(q) }]);
    setText("");
  };

  return (
    <section className="section container chat" id="assistant">
      <h2 className="team-title">Ask our salon assistant</h2>
      <div className="chat-log" role="log" ref={el => { if (el) el.scrollTop = el.scrollHeight; }}>
        {log.map((m, i) => <p key={i} className={m.me ? "me" : ""}>{m.text}</p>)}
      </div>
      <div className="chat-quick">{ASK.map(q => <button type="button" className="desk-btn" key={q} onClick={() => send(q)}>{q}</button>)}</div>
      <form onSubmit={e => { e.preventDefault(); send(text); }}>
        <input aria-label="Your question" placeholder="Type your question" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn btn-gold">Send</button>
      </form>
      <div className="chat-quick">
        <button type="button" className="desk-btn" onClick={() => openBooking()}>Book an appointment</button>
        <button type="button" className="desk-btn" onClick={openHistory}>My Bookings</button>
      </div>
    </section>
  );
}
