import { useCallback, useEffect, useRef, useState } from "react";
import { AppContext } from "./AppContext.jsx";
import { DISTRICTS } from "./data.js";
import { STORE_KEY, store } from "./utils.js";
import { loadConfig, saveConfig } from "./salon.js";
import { CustomerReviews } from "./components/Manage.jsx";
import Header, { ProgressBar, ToTop } from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Chat from "./components/Chat.jsx";
import { Finder, Team, Picker, LoginPage, Account } from "./components/Flow.jsx";
import {
  Services,
  HowItWorks,
  Care,
  Offers,
  Reviews,
  Partner,
} from "./components/Sections.jsx";
import { readUser, saveUser } from "./components/Extra.jsx";
import StaffPage from "./components/Staff.jsx";
import Footer from "./components/Footer.jsx";
import {
  BookingModal,
  HistoryModal,
  PartnerModal,
} from "./components/Modals.jsx";

export default function App() {
  const [bookings, setBookings] = useState(store.all);
  const [config, setConfigState] = useState(loadConfig);
  const setConfig = (c) => {
    saveConfig(c);
    setConfigState(c);
  };
  const [modal, setModal] = useState(null); // "booking" | "history" | "partner" | null
  const [bookingCtx, setBookingCtx] = useState({
    key: 0,
    service: "",
    salon: "Any top-rated salon",
  });
  const [user, setUser] = useState(readUser);
  const login = (me) => {
    const next = { role: "Customer", ...me };
    saveUser(next);
    setUser(next);
    history.replaceState(null, "", location.pathname);
    scrollTo(0, 0);
  };
  const logout = () => {
    saveUser(null);
    setModal(null);
    setUser(null);
  };
  const [district, setDistrict] = useState("");
  const [toast, setToast] = useState({ msg: "", show: false });
  const toastTimer = useRef();

  const showToast = useCallback((msg) => {
    setToast({ msg, show: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(
      () => setToast((t) => ({ ...t, show: false })),
      3200,
    );
  }, []);

  // keep bookings in sync across browser tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORE_KEY) setBookings(store.all());
    };
    addEventListener("storage", onStorage);
    return () => removeEventListener("storage", onStorage);
  }, []);

  const persist = (list) => {
    store.save(list);
    setBookings(list);
  };
  const addBooking = (b) => persist([...store.all(), b]);
  const cancelBooking = (id) =>
    persist(
      store.all().map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)),
    );
  const updateBooking = (id, patch) =>
    persist(store.all().map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const clearBookings = () => persist([]);

  const [pick, setPick] = useState({ key: 0, service: "", stylist: "" });
  const openPicker = (service = "", stylist = "", gender = "") => {
    setPick(p => ({ key: p.key + 1, service, stylist, gender }));
    setModal("pick");
  };
  const openBooking = (service = "", salon = "Any top-rated salon", preset, gender) => {
    if (!preset) {
      if (service) return openPicker(service, "", gender);
      setModal(null);
      setTimeout(() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" }), 0);
      return;
    }
    setBookingCtx(c => ({ key: c.key + 1, service, salon, preset }));
    setModal("booking");
  };
  const openHistory = () => setModal("history");
  const openPartner = () => setModal("partner");
  const closeModal = (name) => setModal((m) => (m === name ? null : m));

  const chooseDistrict = (name, scroll = true) => {
    if (!DISTRICTS[name]) return;
    setDistrict(name);
    if (scroll)
      setTimeout(
        () =>
          document
            .getElementById("salons")
            ?.scrollIntoView({ behavior: "smooth" }),
        0,
      );
  };

  // "Browse Salons" links: until a district is picked, send the visitor to the district picker instead
  const gotoSalons = () => {};

  const ctx = {
    user, logout,
    pick, openPicker, openLogin: () => setModal("login"),
    bookings,
    addBooking,
    cancelBooking,
    clearBookings,
    updateBooking,
    config,
    setConfig,
    openDesk: () => setModal("desk"),
    modal,
    closeModal,
    bookingCtx,
    openBooking,
    openHistory,
    openPartner,
    district,
    chooseDistrict,
    gotoSalons,
    showToast,
  };

  if (!user) return <LoginPage stylists={config.stylists} onLogin={login} />;

  if (user.role !== "Customer")
    return (
      <AppContext.Provider value={ctx}>
        <StaffPage />
      </AppContext.Provider>
    );

  return (
    <AppContext.Provider value={ctx}>
      <ProgressBar />
      <Header />
      <main>
        <Hero />
        <Services />
        <HowItWorks />
        <Care />
        <Offers />
        <Reviews />
        <CustomerReviews />
        <Partner />
        <Team />
        <Chat />
      </main>
      <Footer />
      <ToTop />

      <BookingModal />
      <Picker />
      <Account />
      <HistoryModal />
      <PartnerModal />

      <div
        className={`toast ${toast.show ? "show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast.msg}
      </div>
    </AppContext.Provider>
  );
}
