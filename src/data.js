// Static data for SalonBook (sample listings, services, reviews, country codes).
// Service photos are bundled by Vite (hashed filenames, work in dev and in the production build).
const SERVICE_IMG = Object.fromEntries(
  Object.entries(
    import.meta.glob("./assets/service-*.jpg", {
      eager: true,
      query: "?url",
      import: "default",
    }),
  ).map(([path, url]) => [path.split("/").pop().replace(".jpg", ""), url]),
);

export const COUNTRIES = [
  ["IN", "+91", "India"],
  ["US", "+1", "United States"],
  ["GB", "+44", "United Kingdom"],
  ["AU", "+61", "Australia"],
  ["CA", "+1", "Canada"],
  ["AE", "+971", "United Arab Emirates"],
  ["SG", "+65", "Singapore"],
  ["DE", "+49", "Germany"],
  ["FR", "+33", "France"],
  ["IT", "+39", "Italy"],
  ["ES", "+34", "Spain"],
  ["NL", "+31", "Netherlands"],
  ["CH", "+41", "Switzerland"],
  ["SE", "+46", "Sweden"],
  ["NO", "+47", "Norway"],
  ["DK", "+45", "Denmark"],
  ["IE", "+353", "Ireland"],
  ["PT", "+351", "Portugal"],
  ["PL", "+48", "Poland"],
  ["RU", "+7", "Russia"],
  ["JP", "+81", "Japan"],
  ["KR", "+82", "South Korea"],
  ["CN", "+86", "China"],
  ["HK", "+852", "Hong Kong"],
  ["MY", "+60", "Malaysia"],
  ["ID", "+62", "Indonesia"],
  ["TH", "+66", "Thailand"],
  ["VN", "+84", "Vietnam"],
  ["PH", "+63", "Philippines"],
  ["PK", "+92", "Pakistan"],
  ["BD", "+880", "Bangladesh"],
  ["LK", "+94", "Sri Lanka"],
  ["NP", "+977", "Nepal"],
  ["ZA", "+27", "South Africa"],
  ["NG", "+234", "Nigeria"],
  ["KE", "+254", "Kenya"],
  ["EG", "+20", "Egypt"],
  ["SA", "+966", "Saudi Arabia"],
  ["IL", "+972", "Israel"],
  ["TR", "+90", "Turkey"],
  ["BR", "+55", "Brazil"],
  ["MX", "+52", "Mexico"],
  ["AR", "+54", "Argentina"],
  ["CL", "+56", "Chile"],
  ["CO", "+57", "Colombia"],
  ["NZ", "+64", "New Zealand"],
];
export const flag = (iso) =>
  [...iso].map((c) => String.fromCodePoint(127397 + c.charCodeAt(0))).join("");
const P = (title, text) => ({ title, text });
export const SERVICE_INFO = {
  "Haircuts & Styling": {
    eyebrow: "HAIRCUTS & STYLING",
    title: "A fresh cut that fits you perfectly.",
    description:
      "Classic cuts, fades, layers, blowouts and event styling from stylists who listen first.",
    points: [
      P("Consultation first", "Your stylist plans the look with you."),
      P("All hair types", "Straight, wavy, curly or coily."),
      P("Finish & style", "Walk out ready for any occasion."),
    ],
  },
  "Beard Grooming": {
    eyebrow: "BEARD GROOMING",
    title: "Sharp lines. Clean finish.",
    description:
      "Precision trims, shaping and hot-towel finishes for a beard that looks effortless.",
    points: [
      P("Shape & fade", "Edges tailored to your face shape."),
      P("Hot towel", "Relaxing, skin-friendly finish."),
      P("Care tips", "Oils and routines that keep it healthy."),
    ],
  },
  "Hair Coloring": {
    eyebrow: "HAIR COLORING",
    title: "Colour that turns heads.",
    description:
      "Highlights, balayage, root touch-ups and global colour using gentle, high-quality products.",
    points: [
      P("Patch test", "Safe colour for sensitive scalps."),
      P("Custom shades", "Matched to your skin tone."),
      P("Colour-safe care", "Aftercare to keep it vibrant."),
    ],
  },
  "Skincare & Facials": {
    eyebrow: "SKINCARE & FACIALS",
    title: "Glow from the inside out.",
    description:
      "Deep cleansing, hydration, de-tan and glow treatments chosen for your skin type.",
    points: [
      P("Skin analysis", "We pick the facial your skin needs."),
      P("Gentle products", "Dermatologically tested ranges."),
      P("Instant glow", "Visible freshness after one session."),
    ],
  },
  "Head Spa": {
    eyebrow: "HEAD SPA",
    title: "Switch off. Scalp care that calms.",
    description:
      "Relaxing scalp massage, cleansing and nourishment treatments for healthier hair.",
    points: [
      P("Deep relaxation", "Stress-melting scalp massage."),
      P("Scalp detox", "Removes build-up and oil."),
      P("Hair nourishment", "Stronger, shinier roots."),
    ],
  },
  "Grooming Packages": {
    eyebrow: "GROOMING PACKAGES",
    title: "The complete look in one visit.",
    description:
      "Haircut, beard, facial and more bundled together for special occasions or monthly care.",
    points: [
      P("Best value", "Bundled services cost less."),
      P("One slot", "Everything done in a single visit."),
      P("Occasion-ready", "Perfect before weddings and events."),
    ],
  },
  "Bridal & Party Makeup": {
    eyebrow: "BRIDAL & PARTY MAKEUP",
    title: "Look unforgettable on your big day.",
    description:
      "Wedding, reception and party makeup with hair styling and draping from experienced artists.",
    points: [
      P("Trial session", "Test your look before the day."),
      P("Long-wear makeup", "Photo-ready from morning to night."),
      P("Hair & draping", "Complete bridal packages available."),
    ],
  },
  "Nails & Spa": {
    eyebrow: "NAILS & SPA",
    title: "Beautiful hands and feet.",
    description:
      "Manicures, pedicures, gel polish and nail art in a clean, relaxing setting.",
    points: [
      P("Hygiene first", "Sanitised tools every visit."),
      P("Nail art", "From classic to custom designs."),
      P("Spa finish", "Soft, nourished skin."),
    ],
  },
  "Hair Spa & Treatments": {
    eyebrow: "HAIR SPA & TREATMENTS",
    title: "Repair, nourish and revive.",
    description:
      "Keratin, smoothing and damage-repair treatments tailored to your hair's condition.",
    points: [
      P("Damage repair", "Restores strength and shine."),
      P("Frizz control", "Smooth, manageable hair."),
      P("Home-care advice", "Keep results lasting longer."),
    ],
  },
  "Other / Not sure yet": {
    eyebrow: "CUSTOM REQUEST",
    title: "Not sure what you need? We'll guide you.",
    description:
      "Tell us what you have in mind and the salon will recommend the right service.",
    points: [
      P("Free guidance", "We listen first, then suggest."),
      P("Clear pricing", "Know the cost before you start."),
      P("No pressure", "Change your mind anytime."),
    ],
  },
};
export const DEFAULT_PANEL = {
  eyebrow: "YOUR NEXT LOOK",
  title: "Great hair days start with a great booking.",
  description:
    "Pick a service, choose a time and reserve your chair in under a minute.",
  points: [
    P("Quick booking", "Under a minute from start to finish."),
    P("Real-time slots", "Booked times are blocked automatically."),
    P("Instant confirmation", "Saved straight to your booking history."),
  ],
};
export const TIMES = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];
export const DISTRICTS = {
  Chennai:
    "T. Nagar,Adyar,Anna Nagar,Velachery,Nungambakkam,Besant Nagar,Mylapore,Porur,Tambaram,OMR",
  Coimbatore:
    "RS Puram,Gandhipuram,Peelamedu,Saibaba Colony,Race Course,Singanallur",
  Madurai: "Anna Nagar,KK Nagar,Goripalayam,Tallakulam,Simmakkal,Thirunagar",
  Tiruchirappalli:
    "Thillai Nagar,Srirangam,Cantonment,KK Nagar,Woraiyur,Ariyamangalam",
  Salem: "Fairlands,Hasthampatti,Four Roads,Alagapuram,Suramangalam,Ammapet",
  Tirunelveli:
    "Palayamkottai,Vannarpettai,Junction,Melapalayam,Perumalpuram,KTC Nagar",
  Erode:
    "Perundurai Road,Brough Road,Surampatti,Veerappanchatram,Kasipalayam,Muthampalayam",
  Vellore: "Katpadi,Gandhi Nagar,Sathuvachari,Bagayam,Arcot Road,Thorapadi",
  Thanjavur:
    "Medical College Road,Gandhiji Road,Vallam Road,Srinivasapuram,Old Housing Unit,Pillaiyarpatti",
  Kanchipuram:
    "Gandhi Road,Thirukalimedu,Vedavathi Nagar,Rangasamy Kulam,Orikkai,Sevilimedu",
  Chengalpattu:
    "Maraimalai Nagar,Guduvanchery,Potheri,Singaperumal Koil,Mahindra City,Kelambakkam",
  Tiruppur:
    "Kumaran Road,Avinashi Road,PN Road,Palladam Road,Mangalam Road,Kangeyam Road",
  Kanyakumari:
    "Nagercoil,Marthandam,Colachel,Thuckalay,Kuzhithurai,Kanyakumari Town",
  Thoothukudi:
    "Beach Road,Palayamkottai Road,Millerpuram,Tiruchendur Road,Kovilpatti,Three Mile",
  Dindigul:
    "Nagal Nagar,Spencer Compound,Palani Road,Batlagundu,Thadikombu Road,Nilakottai Road",
};
const NAMES = [
  "Aura Unisex Salon",
  "The Gold Chair",
  "Velvet Touch Beauty",
  "Mane Attraction",
  "Shear Elegance",
  "Luxe Looks Studio",
  "Blush & Blade",
  "Royal Crown Salon",
  "Studio Nine",
  "The Style Loft",
  "Tress & Tone",
  "Bliss Beauty Bar",
  "Cut Above",
  "Regal Mane",
  "Glow & Co.",
  "Urban Trim Lounge",
  "Silk & Shine",
  "Crown & Comb",
];
const TYPES = ["Unisex", "Unisex", "Unisex", "Men", "Women"];
const TAGS = {
  Unisex: ["Haircut", "Facial", "Color", "Spa"],
  Men: ["Haircut", "Beard", "Grooming", "Head Spa"],
  Women: ["Bridal", "Color", "Nails", "Hair Spa"],
};
export const IMAGES = [
  "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
];

function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (const c of seedStr) {
    h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
export function buildSalons(district) {
  const rand = rng(district);
  const areas = DISTRICTS[district].split(",");
  const offset = Math.floor(rand() * IMAGES.length);
  const pool = [...NAMES].sort(() => rand() - 0.5).slice(0, 10);
  return pool
    .map((name, i) => {
      const type = TYPES[Math.floor(rand() * TYPES.length)];
      const tags = [...TAGS[type]].sort(() => rand() - 0.5).slice(0, 3);
      const hour = [4, 5, 6][Math.floor(rand() * 3)];
      const min = ["00", "30"][Math.floor(rand() * 2)];
      return {
        name,
        type,
        tags,
        area: areas[i % areas.length],
        rating: Math.round((4.2 + rand() * 0.7) * 10) / 10,
        reviews: 120 + Math.floor(rand() * 2300),
        price: 199 + Math.floor(rand() * 12) * 50,
        slot: `${hour}:${min} PM`,
        img: IMAGES[(i + offset) % IMAGES.length],
      };
    })
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
}

export const REVIEWS = [
  [
    "Arun R.",
    "Chennai",
    "Haircut & Beard",
    5,
    "Booked during my lunch break, walked in at 1:00 PM and was done in 40 minutes.",
  ],
  [
    "Priya K.",
    "Coimbatore",
    "Bridal Makeup",
    5,
    "I compared prices and reviews first. My bridal trial was smooth and the stylist was exactly as shown.",
  ],
  [
    "Sneha M.",
    "Madurai",
    "Facial",
    4,
    "Rescheduling took one tap, and the reminder saved me from forgetting my appointment.",
  ],
  [
    "Karthik S.",
    "Tiruchirappalli",
    "Beard Grooming",
    5,
    "Clean shop, sharp trim and no waiting. The slot I picked was honoured to the minute.",
  ],
  [
    "Divya L.",
    "Salem",
    "Hair Spa",
    5,
    "Loved seeing the price before booking. My hair feels amazing after the spa treatment.",
  ],
  [
    "Mohammed I.",
    "Vellore",
    "Haircut",
    4,
    "Found a great barber near my office in two minutes. Will book again next month.",
  ],
  [
    "Lakshmi N.",
    "Erode",
    "Hair Coloring",
    5,
    "The colorist understood exactly what I wanted. Reviews on the app were spot on.",
  ],
  [
    "Vignesh P.",
    "Tirunelveli",
    "Grooming Package",
    5,
    "Haircut, beard and facial in one booking. Great value and very relaxing.",
  ],
  [
    "Anjali T.",
    "Kanchipuram",
    "Nails & Spa",
    4,
    "Neat, hygienic and beautiful nail art. Confirmation came instantly on my phone.",
  ],
  [
    "Rahul D.",
    "Chengalpattu",
    "Head Spa",
    5,
    "Best head massage I have had. Booking took less than a minute.",
  ],
];

export const SERVICES = [
  {
    service: "Haircuts & Styling",
    forWho: "men",
    img: SERVICE_IMG["service-01"],
    fb: [],
    alt: "Barber styling a men's haircut",
    symbol: "✂",
    desc: "Classic cuts, fades, blowouts, and event styling.",
    from: "From ₹499",
  },
  {
    service: "Beard Grooming",
    forWho: "men",
    img: SERVICE_IMG["service-02"],
    fb: [],
    alt: "Men's beard grooming",
    symbol: "✧",
    desc: "Precision trims, shaping, and styling.",
    from: "From ₹299",
  },
  {
    service: "Hair Coloring",
    forWho: "men",
    img: SERVICE_IMG["service-03"],
    fb: [],
    alt: "Hair coloring at a salon",
    symbol: "◉",
    desc: "Highlights, balayage, root touch-ups, and global color.",
    from: "From ₹999",
  },
  {
    service: "Skincare & Facials",
    forWho: "men",
    img: SERVICE_IMG["service-04"],
    fb: [],
    alt: "Relaxing facial treatment",
    symbol: "✿",
    desc: "Deep cleansing, hydration, detan, and glow treatments.",
    from: "From ₹799",
  },
  {
    service: "Head Spa",
    forWho: "men",
    img: SERVICE_IMG["service-05"],
    fb: [],
    alt: "Relaxing spa treatment",
    symbol: "☼",
    desc: "Relaxing scalp treatments and hair nourishment.",
    from: "From ₹899",
  },
  {
    service: "Grooming Packages",
    forWho: "men",
    img: SERVICE_IMG["service-06"],
    fb: [
      "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=700&q=85",
      "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=700&q=85",
    ],
    alt: "Barber shop grooming tools",
    symbol: "♛",
    desc: "Complete grooming solutions for every occasion.",
    from: "From ₹1,499",
  },
  {
    service: "Haircuts & Styling",
    forWho: "women",
    img: SERVICE_IMG["service-07"],
    fb: [],
    alt: "Woman with styled hair",
    symbol: "✂",
    desc: "Trendy cuts, layers, blowouts, and occasion styling.",
    from: "From ₹599",
  },
  {
    service: "Hair Coloring",
    forWho: "women",
    img: SERVICE_IMG["service-08"],
    fb: [],
    alt: "Woman with beautiful colored hair",
    symbol: "◉",
    desc: "Balayage, highlights, and vibrant color treatments.",
    from: "From ₹1,499",
  },
  {
    service: "Skincare & Facials",
    forWho: "women",
    img: SERVICE_IMG["service-09"],
    fb: [],
    alt: "Woman receiving a skincare treatment",
    symbol: "✿",
    desc: "Hydrating, brightening, and glow treatments.",
    from: "From ₹999",
  },
  {
    service: "Bridal & Party Makeup",
    forWho: "women",
    img: SERVICE_IMG["service-10"],
    fb: [],
    alt: "Professional makeup look",
    symbol: "♕",
    desc: "Wedding, reception, and special-event makeup.",
    from: "From ₹3,999",
  },
  {
    service: "Nails & Spa",
    forWho: "women",
    img: SERVICE_IMG["service-11"],
    fb: [],
    alt: "Manicure and nail art",
    symbol: "◇",
    desc: "Manicures, pedicures, gel polish, and nail art.",
    from: "From ₹699",
  },
  {
    service: "Hair Spa & Treatments",
    forWho: "women",
    img: SERVICE_IMG["service-12"],
    fb: [],
    alt: "Hair spa and salon treatment",
    symbol: "❀",
    desc: "Keratin, nourishment, and damage repair.",
    from: "From ₹1,299",
  },
];

export const FAQ = [
  [
    "How do I book an appointment?",
    "Select your district, pick a salon, choose a service, date and time, then confirm. You receive a confirmation right away.",
  ],
  [
    "Can I cancel or reschedule?",
    "Yes. You can change your slot from your confirmation message. Each salon lists its own cancellation window.",
  ],
  [
    "Are the prices shown final?",
    "Prices shown are starting prices. The salon confirms the final amount based on hair length and add-ons before your service begins.",
  ],
  [
    "Do salons serve both men and women?",
    "Many are unisex. Use the Unisex, Men and Women filters to see the right salons for you.",
  ],
  [
    "I own a salon. How do I join?",
    "Choose “Partner With Us” below and share your details. Our team will contact you to set up your dashboard.",
  ],
];

// Each coupon is valid only for the services listed. Edit this table to change the rules.
export const COUPONS = {
  WELCOME20: {
    label: "20% off",
    newOnly: true,
    services: ["Haircuts & Styling", "Beard Grooming", "Skincare & Facials"],
  },
  BRIDE15: { label: "15% off", services: ["Bridal & Party Makeup"] },
  FRIEND200: {
    label: "₹200 off",
    services: ["Hair Coloring", "Hair Spa & Treatments", "Nails & Spa"],
  },
};
