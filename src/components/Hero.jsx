import { useRef } from "react";
import { useApp } from "../AppContext.jsx";
import { useScroll } from "../hooks.js";
import { DISTRICTS } from "../data.js";

const reduce =
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const { district, chooseDistrict, openBooking, gotoSalons } = useApp();
  const bgRef = useRef(null);

  // parallax on the hero background (DOM write, so scrolling doesn't re-render React)
  useScroll(() => {
    if (!reduce && innerWidth > 900 && scrollY < innerHeight) {
      bgRef.current.style.transform = `scale(1.05) translateY(${scrollY * 0.18}px)`;
    }
  });

  return (
    <section className="hero" id="top">
      <div className="hero-bg" ref={bgRef} aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Your style. Your moment.</p>
          <h1>
            Book Your Next
            <br />
            Look in <span>Seconds</span> <em>♡</em>
          </h1>
          <p className="hero-subtitle">
            Discover top-rated salons, choose your favorite stylist, and reserve
            your chair—no waiting, no phone calls.
          </p>

          <div className="hero-actions">
            <button className="btn btn-gold" onClick={() => openBooking()}>
              Book an Appointment <span>→</span>
            </button>
            <a className="btn btn-outline" href="#salons" onClick={gotoSalons}>
              Explore Salons <span>→</span>
            </a>
          </div>

          <div className="district-box">
            <label htmlFor="districtSelect">
              Find the best salons in your district
            </label>
            <div className={`district-field ${district ? "" : "is-empty"}`}>
              <span className="pin" aria-hidden="true">
                ⌖
              </span>
              <select
                id="districtSelect"
                aria-label="Select your district"
                value={district}
                onChange={(e) =>
                  e.target.value && chooseDistrict(e.target.value)
                }
              >
                <option value="">Select your district</option>
                {Object.keys(DISTRICTS).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
            <p className="district-hint">
              Choose a district to explore its top-rated salon listings.
            </p>
          </div>

          <ul className="hero-trust">
            <li>
              <b>2,500+</b> partner salons
            </li>
            <li>
              <b>4.8★</b> average rating
            </li>
            <li>
              <b>Instant</b> confirmation
            </li>
          </ul>
        </div>
      </div>
      <div className="float-chip chip-1">
        <span className="dot" />
        Today · 4:30 PM slot open
      </div>
      <div className="float-chip chip-2">
        <b>4.9 ★</b> Top rated stylist
      </div>
      <p className="hero-caption">
        Look Good
        <br />
        Feel Great <span>♡</span>
      </p>
      <a
        className="scroll-cue"
        href="#salons"
        aria-label="Scroll down"
        onClick={gotoSalons}
      >
        <span />
      </a>
    </section>
  );
}
