import { useState } from "react";
import { useApp } from "../AppContext.jsx";
import { useScroll } from "../hooks.js";
import { statusOf } from "../utils.js";

const LINKS = [
  ["top", "Home"],
  ["stylists", "Our Stylists"],
  ["services", "Services"],
  ["about", "About Us"],
  ["footer", "Contact"],
];

export function ProgressBar() {
  const [w, setW] = useState(0);
  useScroll(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    setW(max > 0 ? (scrollY / max) * 100 : 0);
  });
  return <div className="progress" style={{ width: w + "%" }} />;
}

export function ToTop() {
  const [show, setShow] = useState(false);
  useScroll(() => setShow(scrollY > 700));
  return (
    <button
      className={`to-top ${show ? "show" : ""}`}
      aria-label="Back to top"
      onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
    >
      ↑
    </button>
  );
}

export default function Header() {
  const { bookings, openHistory, openLogin, gotoSalons } = useApp();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");

  useScroll(() => {
    setScrolled(scrollY > 40);
    let cur = "top";
    LINKS.forEach(([id]) => {
      const s = document.getElementById(id);
      if (s && !s.hidden && s.getBoundingClientRect().top < 180) cur = id;
    });
    setActive(cur);
  });

  const upcoming = bookings.filter((b) => statusOf(b) === "upcoming").length;

  const onNav = (e, id) => {
    setMenu(false);
    if (id === "salons") gotoSalons(e);
  };

  return (
    <header
      className={`site-header ${scrolled ? "scrolled" : ""}`}
      id="siteHeader"
    >
      <nav className="navbar container" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="SalonBook home">
          <span className="brand-mark">❀</span>
          <span>
            Salon<span className="gold">Book</span>
          </span>
        </a>
        <button
          className="menu-toggle"
          aria-label="Open navigation"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? "×" : "☰"}
        </button>
        <div className={`nav-links ${menu ? "open" : ""}`}>
          {LINKS.map(([id, label]) => (
            <a
              key={id}
              className={active === id ? "active" : ""}
              href={`#${id}`}
              onClick={(e) => onNav(e, id)}
            >
              {label}
            </a>
          ))}
        </div>
        <button type="button" className="login-btn" onClick={openLogin}>Account</button>
        <button className="hist-btn"
          aria-label="Open my booking history"
          onClick={openHistory}
        >
          <span className="hb-ico" aria-hidden="true">
            ◷
          </span>
          <span className="hb-full">My Bookings</span>
          <span className="hb-short">History</span>
          <b className="hb-count" hidden={!upcoming}>
            {upcoming}
          </b>
        </button>
      </nav>
    </header>
  );
}
