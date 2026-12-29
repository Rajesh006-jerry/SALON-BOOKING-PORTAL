import { useRef } from "react";
import { useApp } from "../AppContext.jsx";
import { useScroll } from "../hooks.js";
import { Reveal, CountUp, Img, stagger } from "./Reveal.jsx";
import ScratchCard from "./ScratchCard.jsx";
import { SERVICES, REVIEWS, FAQ, COUPONS } from "../data.js";
import { hasActiveBooking, joinList } from "../utils.js";

const Heading = ({ children }) => (
  <Reveal className="section-heading">
    <span />
    <h2>{children}</h2>
    <span />
  </Reveal>
);

const Icon = ({ w = 2.2, children }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

/* ---------------- Services ---------------- */
export function Services() {
  const { openBooking } = useApp();
  return (
    <section className="section container" id="services">
      <Heading>Popular Services</Heading>
      <div className="service-grid">
        {SERVICES.map((s, i) => {
          const go = () => openBooking(s.service);
          return (
            <Reveal
              as="article"
              key={i}
              className="service-card"
              delay={stagger(i)}
              tabIndex={0}
              role="button"
              style={{ cursor: "pointer" }}
              onClick={go}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  go();
                }
              }}
            >
              <div className="svc-img">
                <span className={`svc-for ${s.forWho}`}>
                  For {s.forWho === "men" ? "Men" : "Women"}
                </span>
                <Img src={s.img} fallbacks={s.fb} alt={s.alt} />
              </div>
              <div className="service-info">
                <span className="service-symbol">{s.symbol}</span>
                <h3>{s.service}</h3>
                <p>{s.desc}</p>
                <div className="svc-meta">
                  <span>{s.from}</span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
const STEPS = [
  {
    num: "01",
    title: "Find Your Salon",
    text: "Browse verified salons near you by rating, price, and services.",
    list: [
      "Filter by men, women or unisex",
      "Compare real customer reviews",
      "See clear prices up front",
    ],
    tag: "Takes 30 seconds",
    icon: (
      <Icon>
        <circle cx="21" cy="21" r="11" />
        <path d="m30 30 10 10" />
        <path d="M21 16.5v9M16.5 21h9" />
      </Icon>
    ),
  },
  {
    num: "02",
    title: "Pick a Time & Stylist",
    text: "View real-time availability, choose your preferred specialist, and select a slot.",
    list: [
      "Live slots, no phone calls",
      "Choose your favourite stylist",
      "Add multiple services in one visit",
    ],
    tag: "Live availability",
    featured: true,
    icon: (
      <Icon>
        <circle cx="24" cy="24" r="16" />
        <path d="M24 14v10l7 4" />
      </Icon>
    ),
  },
  {
    num: "03",
    title: "Confirm & Relax",
    text: "Get instant booking confirmation and automated reminders.",
    list: [
      "Confirmation by SMS and email",
      "Free reminders before your visit",
      "Reschedule anytime in one tap",
    ],
    tag: "Instant confirmation",
    icon: (
      <Icon>
        <path d="M24 5l5 3.5 6-.5 2 5.7 5 3.3-1.8 5.8 1.8 5.7-5 3.4-2 5.6-6-.4L24 43l-5-3.4-6 .4-2-5.6-5-3.4 1.8-5.7L5 17.5l5-3.3 2-5.7 6 .5z" />
        <path d="m16.5 24 5 5 10-10" />
      </Icon>
    ),
  },
];

export function HowItWorks() {
  const { openBooking } = useApp();
  const stepsRef = useRef(null),
    lineRef = useRef(null);

  // progress line grows as the steps scroll into view (direct DOM write to avoid re-rendering per scroll event)
  useScroll(() => {
    const r = stepsRef.current.getBoundingClientRect();
    lineRef.current.style.width =
      Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / (r.height * 0.9))) *
        100 +
      "%";
  });

  return (
    <section className="how-section" id="how">
      <div className="how-glow g1" />
      <div className="how-glow g2" />
      <div className="container how-inner">
        <Reveal className="how-head">
          <p className="eyebrow">Simple. Fast. Effortless.</p>
          <h2>Your perfect appointment in three easy steps</h2>
          <p>
            From discovering a salon to walking into your chair, we take care of
            every detail so you can simply relax.
          </p>
        </Reveal>

        <div className="how-steps" ref={stepsRef}>
          <div className="how-line">
            <i ref={lineRef} />
          </div>
          {STEPS.map((s, i) => (
            <Reveal
              as="article"
              key={s.num}
              className={`how-card ${s.featured ? "featured" : ""}`}
              delay={stagger(i)}
            >
              <span className="how-num">{s.num}</span>
              <div className="how-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul>
                {s.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <span className="how-tag">{s.tag}</span>
            </Reveal>
          ))}
        </div>

        <Reveal className="how-stats">
          <div>
            <CountUp value={2500} suffix="+" />
            <span>Partner salons</span>
          </div>
          <div>
            <CountUp value={1200000} suffix="+" />
            <span>Appointments booked</span>
          </div>
          <div>
            <CountUp value={48} decimals={1} div={10} />
            <span>Average rating out of 5</span>
          </div>
          <div>
            <CountUp value={98} suffix="%" />
            <span>On-time arrivals</span>
          </div>
        </Reveal>
        <Reveal className="how-cta">
          <button className="btn btn-gold" onClick={() => openBooking()}>
            Start booking <span>→</span>
          </button>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Care you can count on ---------------- */
const CARE = [
  {
    title: "Verified Salons",
    text: "Licences, hygiene and service quality checked before a salon goes live.",
    icon: (
      <>
        <path d="M24 5 8 11v11c0 10 7 17 16 21 9-4 16-11 16-21V11z" />
        <path d="m16 24 6 6 11-12" />
      </>
    ),
  },
  {
    title: "Skilled Professionals",
    text: "Choose stylists by experience, specialty and real customer ratings.",
    icon: (
      <>
        <circle cx="24" cy="16" r="8" />
        <path d="M8 42c1-9 8-14 16-14s15 5 16 14" />
      </>
    ),
  },
  {
    title: "Clear Pricing",
    text: "See starting prices up front. No hidden fees at checkout.",
    icon: (
      <>
        <path d="M6 24 24 6h16v16L22 40z" />
        <circle cx="32" cy="14" r="2.5" />
      </>
    ),
  },
  {
    title: "Hygiene First",
    text: "Sanitised tools and fresh towels are part of every partner standard.",
    icon: <path d="M24 6l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />,
  },
  {
    title: "Easy Rescheduling",
    text: "Change or cancel your slot in one tap, straight from your confirmation.",
    icon: (
      <>
        <rect x="7" y="10" width="34" height="31" rx="5" />
        <path d="M7 20h34M16 6v8M32 6v8" />
        <path d="m18 31 4 4 8-8" />
      </>
    ),
  },
  {
    title: "Rewards & Offers",
    text: "Earn points on every visit and unlock member-only deals.",
    icon: (
      <>
        <rect x="7" y="19" width="34" height="8" rx="2" />
        <path d="M10 27v14h28V27M24 19v22" />
        <path d="M24 19c-5 0-10-2-8-6s8 0 8 6c0-6 6-10 8-6s-3 6-8 6" />
      </>
    ),
  },
];

export function Care() {
  const { openBooking } = useApp();
  return (
    <section className="section container" id="about">
      <div className="care">
        <Reveal className="care-intro">
          <p className="eyebrow">Our promise</p>
          <h2>Care You Can Count On</h2>
          <p>
            Every salon on SalonBook is checked for hygiene, skill and fair
            pricing, so you can book with complete confidence.
          </p>
          <div className="care-rating">
            <b>
              4.8<small>/5</small>
            </b>
            <div>
              <span className="stars-static">★★★★★</span>
              <small>From 1.2M+ completed visits</small>
            </div>
          </div>
          <button className="btn btn-gold" onClick={() => openBooking()}>
            Book with confidence <span>→</span>
          </button>
        </Reveal>
        <div className="care-grid">
          {CARE.map((c, i) => (
            <Reveal
              as="article"
              key={c.title}
              className="care-card"
              delay={stagger(i)}
            >
              <i>
                <Icon w={2.4}>{c.icon}</Icon>
              </i>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Offers ---------------- */
const OFFERS = [
  {
    badge: "New customers",
    title: "20% off your first booking",
    text: "Valid on any service at partner salons.",
    code: "WELCOME20",
  },
  {
    badge: "Bridal season",
    title: "Bridal package from ₹14,999",
    text: "Makeup, hair styling and draping in one booking.",
    code: "BRIDE15",
    dark: true,
  },
  {
    badge: "Refer a friend",
    title: "Give ₹200, get ₹200",
    text: "Rewards land in your wallet after their first visit.",
    code: "FRIEND200",
  },
];

export function Offers() {
  const { bookings } = useApp();
  // "New customers" coupon disappears once the visitor has an active booking
  const offers = OFFERS.filter(
    (o) => !(COUPONS[o.code].newOnly && hasActiveBooking(bookings)),
  );
  return (
    <section className="section container" id="offers">
      <Heading>Offers for You</Heading>
      <div className="offer-grid">
        {offers.map((o, i) => (
          <Reveal
            as="article"
            key={o.code}
            className={`offer ${o.dark ? "dark" : ""}`}
            delay={stagger(i)}
          >
            <p className="offer-badge">{o.badge}</p>
            <h3>{o.title}</h3>
            <p>
              Valid on {joinList(COUPONS[o.code].services)}. Enter the code when
              booking.
            </p>
            <ScratchCard code={o.code} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Reviews ---------------- */
function Review({ r, hidden }) {
  const [name, city, service, stars, text] = r;
  return (
    <article className="review" aria-hidden={hidden || undefined}>
      <div className="stars-static">
        {"★".repeat(stars)}
        {"☆".repeat(5 - stars)}
      </div>
      <p>“{text}”</p>
      <div className="who">
        <span className="avatar">
          {name
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
        <div>
          <b>{name}</b>
          <small>
            {city} · {service}
          </small>
        </div>
      </div>
    </article>
  );
}

export function Reviews() {
  return (
    <section className="section" id="reviews">
      <div className="container">
        <Heading>Loved by Customers</Heading>
      </div>
      <div className="marquee" aria-label="Customer reviews">
        <div className="marquee-track">
          {REVIEWS.map((r) => (
            <Review key={r[0]} r={r} />
          ))}
          {REVIEWS.map((r) => (
            <Review key={"dup" + r[0]} r={r} hidden />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq() {
  return (
    <section className="section container faq-section" id="faq">
      <Heading>Frequently Asked Questions</Heading>
      <Reveal className="faq">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}

/* ---------------- Partner ---------------- */
export function Partner() {
  const { openPartner } = useApp();
  return (
    <Reveal as="section" className="partner container" id="partner">
      <div className="partner-copy">
        <p className="eyebrow">For salon owners</p>
        <h2>Grow Your Salon Business Effortlessly</h2>
        <p>
          Manage appointments, reduce no-shows, track staff schedules, and
          attract new local clients—all from one simple dashboard.
        </p>
        <button className="btn btn-gold" onClick={openPartner}>
          Partner With Us <span>→</span>
        </button>
      </div>
      <div
        className="partner-image"
        role="img"
        aria-label="Elegant modern salon interior"
      />
    </Reveal>
  );
}
