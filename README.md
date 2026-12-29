# SalonBook — React (Vite)

React version of the SalonBook site. Same design (`src/styles.css` is the original stylesheet, including the fixed popup close button) and same features.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

- `src/App.jsx` — app state (bookings, which modal is open, district, toast) shared through `AppContext`
- `src/data.js` — districts, sample salon generator, services (photos in `src/assets/service-*.jpg`), reviews, FAQ, country codes, coupons
- `src/utils.js` — localStorage store (`salonbookBookings`), validation, date helpers
- `src/components/` — Header, Hero, Salons, Sections (services, how it works, care, offers, reviews, FAQ, partner), ScratchCard, Footer, Modals (booking / history / partner), Reveal (scroll-reveal, count-up, image fallback)

Salon names, ratings and prices are generated sample data (`buildSalons` in `src/data.js`) — replace with an API call. Set `BLOCK_PER_SALON = true` in `src/utils.js` to block slots per salon instead of globally.

# SALON-BOOKING-PORTAL

## Requirements status

| Requirement                 | Current status                             |
| --------------------------- | ------------------------------------------ |
| Service catalog             | Implemented (sample prices)                |
| Service duration management | Implemented (Salon desk)                   |
| Stylist profiles            | Implemented (shared across salons)         |
| Stylist shift management    | Implemented (Salon desk)                   |
| Appointment booking         | Implemented                                |
| Reschedule appointment      | Implemented                                |
| Cancel appointment          | Implemented                                |
| Customer check-in           | Implemented                                |
| Service completion          | Implemented                                |
| Billing and payment         | Payment recording only, no payment gateway |
| Customer feedback           | Implemented                                |

Data is stored in this browser. The Salon desk (opened from My Bookings) has no login.
