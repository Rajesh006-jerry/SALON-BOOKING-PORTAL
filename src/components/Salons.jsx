import { useMemo, useState } from "react";
import { useApp } from "../AppContext.jsx";
import { Reveal } from "./Reveal.jsx";
import { DISTRICTS, buildSalons } from "../data.js";

const CHIPS = ["all", "Unisex", "Men", "Women"];

function Results({ district }) {
  const { chooseDistrict, openBooking } = useApp();
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const data = useMemo(() => buildSalons(district), [district]);

  const rankOf = new Map(data.map((s, i) => [s, i + 1]));
  let list = data.filter((s) => typeFilter === "all" || s.type === typeFilter);
  if (sortBy === "price") list = [...list].sort((a, b) => a.price - b.price);
  if (sortBy === "reviews")
    list = [...list].sort((a, b) => b.reviews - a.reviews);

  return (
    <div id="salonsResults">
      <div className="results-bar">
        <div className="chips" role="group" aria-label="Filter by salon type">
          {CHIPS.map((c) => (
            <button
              key={c}
              className={`chip ${typeFilter === c ? "active" : ""}`}
              onClick={() => setTypeFilter(c)}
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
        <div className="results-tools">
          <select
            aria-label="Change district"
            value={district}
            onChange={(e) => chooseDistrict(e.target.value, false)}
          >
            {Object.keys(DISTRICTS).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <select
            aria-label="Sort salons"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="rating">Top rated</option>
            <option value="price">Price: low to high</option>
            <option value="reviews">Most reviewed</option>
          </select>
        </div>
      </div>

      <div className="salon-grid">
        {list.length ? (
          list.map((s, i) => {
            const rank = rankOf.get(s);
            return (
              <article
                className="salon-card"
                key={s.name}
                style={{ "--d": `${i * 60}ms` }}
              >
                <div className="salon-meta">
                  <span className={`rank ${rank <= 3 ? "top" : ""}`}>
                    {rank <= 3 ? "♛ " : ""}#{rank}
                  </span>
                  <span className="rate-pill">
                    <i>★</i> {s.rating.toFixed(1)}
                  </span>
                </div>
                <div className="salon-body">
                  <h3>{s.name}</h3>
                  <span className="salon-area">
                    ⌖ {s.area}, {district}
                  </span>
                  <div className="rating-row">
                    <span className="stars" style={{ "--r": s.rating }}>
                      ★★★★★
                    </span>
                    <b>{s.rating.toFixed(1)}</b> ({s.reviews.toLocaleString()})
                  </div>
                  <div className="tags">
                    <span className="tag">{s.type}</span>
                    {s.tags.slice(0, 2).map((t) => (
                      <span className="tag" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="salon-foot">
                    <div className="price">
                      from<b>₹{s.price}</b>
                      <span className="slot">Next slot {s.slot}</span>
                    </div>
                    <button
                      className="book-mini"
                      onClick={() => openBooking("", `${s.name} · ${s.area}`)}
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <p className="no-results">
            No salons of this type in the top 10. Try another filter.
          </p>
        )}
      </div>
      <p className="data-note">
        Sample listings for demonstration. Connect your salon database to show
        real ratings and availability.
      </p>
    </div>
  );
}

export default function Salons() {
  const { district } = useApp();
  return (
    <section
      className="section container salons-section"
      id="salons"
      hidden={!district}
    >
      <Reveal className="section-heading">
        <span />
        <h2>
          {district ? `Top 10 Salons in ${district}` : "Top Salons Near You"}
        </h2>
        <span />
      </Reveal>
      <Reveal as="p" className="section-sub">
        Ranked by customer rating. Tap Book to reserve your chair.
      </Reveal>
      {/* key resets the filter + sort whenever the district changes, like the original */}
      {district && <Results key={district} district={district} />}
    </section>
  );
}
