import { useApp } from "../AppContext.jsx";

export default function Footer() {
  const { showToast, gotoSalons } = useApp();
  return (
    <footer className="footer" id="footer">
      <div className="container newsletter">
        <div>
          <h3>Get salon deals in your inbox</h3>
          <p>New offers and style ideas, once a week.</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.currentTarget.reset();
            showToast("Subscribed! Watch your inbox for offers.");
          }}
        >
          <input
            type="email"
            placeholder="Enter your email"
            aria-label="Email address"
            required
          />
          <button className="btn btn-gold" type="submit">
            Subscribe
          </button>
        </form>
      </div>
      <div className="container footer-inner">
        <div className="footer-brand">
          <a className="brand" href="#top">
            <span className="brand-mark">❀</span>
            <span>
              Salon<span className="gold">Book</span>
            </span>
          </a>
          <p>Making self-care simple, fast, and stress-free.</p>
        </div>
        <nav className="footer-column" aria-label="Quick links">
          <h3>Quick Links</h3>
          <a href="#top">Home</a>
          <a href="#stylists" onClick={gotoSalons}>
            Our Stylists
          </a>
          <a href="#services">Services</a>
          <a href="#about">About Us</a>
        </nav>
        <nav className="footer-column" aria-label="Support">
          <h3>Support</h3>
          <a href="#faq">Help Center</a>
          <a href="#faq">Cancellation Policy</a>
          <a href="#footer">Privacy Policy</a>
          <a href="#footer">Terms of Service</a>
        </nav>
        <div className="footer-column">
          <h3>Contact Us</h3>
          <ul className="footer-contact">
            <li>
              <span aria-hidden="true">✉</span>
              <a href="mailto:rajeshs18022006@gmail.com">
                rajeshs18022006@gmail.com
              </a>
            </li>
            <li>
              <span aria-hidden="true">☎</span>
              <a href="tel:+919025461022">+91 9025461022</a>
            </li>
            <li>
              <span aria-hidden="true">◷</span>Mon–Sun, 9 AM – 9 PM
            </li>
          </ul>
          <div className="socials">
            <a href="#" aria-label="Instagram">
              ◎
            </a>
            <a href="#" aria-label="Facebook">
              f
            </a>
            <a href="#" aria-label="YouTube">
              ▶
            </a>
          </div>
        </div>
      </div>
      <div className="copyright">
        © {new Date().getFullYear()} SalonBook. All rights reserved.
      </div>
    </footer>
  );
}
