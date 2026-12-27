import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { LockKeyhole, Sparkles } from "lucide-react";

import { weddingData } from "./data/weddingData";

import WelcomeHero from "./components/WelcomeHero";
import Countdown from "./components/Countdown";
import EventTimeline from "./components/EventTimeline";
import FamilySection from "./components/FamilySection";
import FloatingPetals from "./components/FloatingPetals";
import Gallery from "./components/Gallery";
import MusicPlayer from "./components/MusicPlayer";
import GuestWishes from "./components/GuestWishes";
import ShareInvite from "./components/ShareInvite";
import RSVPForm from "./components/RSVPForm";
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ProtectedAdminRoute from "./admin/ProtectedAdminRoutes";
import "./index.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function PublicInvitation() {
  const [language, setLanguage] = useState("hi");
  const [entered, setEntered] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [theme, setTheme] = useState("maroon");
  const [wedding, setWedding] = useState(weddingData);

  const isCoupleLoggedIn = Boolean(sessionStorage.getItem("adminToken"));

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_BASE}/wedding`)
      .then((res) => {
        if (active && res.data?.content) {
          setWedding((prev) => ({
            ...prev,
            ...res.data.content,
            families: prev.families,
          }));
        }
      })
      .catch(() => {
        // Fallback to local weddingData if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const content = {
    hi: {
      blessing: "॥ श्री गणेशाय नमः ॥",
      invitation: "सप्रेम आमंत्रण",
      title: "शुभ विवाह",
      subtitle: wedding.subtitleHi || "दो दिल, एक खूबसूरत सफर",
      message:
        wedding.messageHi ||
        "हमारे इस शुभ अवसर पर सपरिवार पधारकर हमें अनुग्रहित करें।",
      enter: "शाही निमंत्रण खोलें",
      eventsNav: "कार्यक्रम",
      gallery: "यादों की झलक",
      venue: "विवाह स्थल",
      rsvpNav: "उपस्थिति",
      wishesNav: "शुभकामनाएँ",
      venueText: wedding.venue?.hindi || weddingData.venue.hindi,
      footer: "आपकी उपस्थिति हमारे लिए सौभाग्य की बात होगी।",
      language: "English",
      coupleBtn: isCoupleLoggedIn ? "स्टूडियो" : "लॉगिन",
    },
    en: {
      blessing: "|| Shree Ganeshaya Namah ||",
      invitation: "You Are Cordially Invited",
      title: "Wedding Celebration",
      subtitle: wedding.subtitleEn || "Two Hearts, One Beautiful Journey",
      message:
        wedding.messageEn ||
        "We warmly invite you and your family to celebrate our special day.",
      enter: "Open Royal Invitation",
      eventsNav: "Events",
      gallery: "Gallery",
      venue: "Venue",
      rsvpNav: "RSVP",
      wishesNav: "Wishes",
      venueText: wedding.venue?.english || weddingData.venue.english,
      footer: "Your presence will make our celebration even more special.",
      language: "हिन्दी",
      coupleBtn: isCoupleLoggedIn ? "Studio" : "Login",
    },
  };

  const t = content[language];

  return (
    <div className={`app-container theme-${theme}`}>
      <FloatingPetals />

      {/* Top Controls: Language Switcher + Login */}
      <div className="floating-top-controls">
        <Link
          to={isCoupleLoggedIn ? "/admin/dashboard" : "/admin/login"}
          className="couple-login-pill"
        >
          <LockKeyhole size={14} />
          <span>{t.coupleBtn}</span>
        </Link>

        <button
          className="language-switch"
          onClick={() =>
            setLanguage((previous) =>
              previous === "hi" ? "en" : "hi"
            )
          }
        >
          {t.language}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!entered ? (
          <WelcomeHero
            key="welcome-hero"
            wedding={wedding}
            language={language}
            t={t}
            guestName={guestName}
            setGuestName={setGuestName}
            theme={theme}
            setTheme={setTheme}
            onEnter={() => {
              setEntered(true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ) : (
          <motion.main
            key="main-invitation"
            className="invitation-page"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* Interactive Quick Navigation */}
            <nav className="royal-quick-nav" aria-label="Invitation sections">
              <a href="#events">{t.eventsNav}</a>
              <a href="#gallery">{t.gallery}</a>
              <a href="#venue">{t.venue}</a>
              <a href="#rsvp">{t.rsvpNav}</a>
              <a href="#wishes">{t.wishesNav}</a>
            </nav>

            {/* Inner Banner */}
            <section className="inner-banner" id="home">
              {guestName.trim() && (
                <p className="banner-personal-tag">
                  <Sparkles size={14} />{" "}
                  {language === "hi"
                    ? `${guestName.trim()} जी का हार्दिक स्वागत है`
                    : `Welcome, ${guestName.trim()}`}
                </p>
              )}

              <p className="ganesh-text">{t.blessing}</p>

              <p className="invitation-text">{t.invitation}</p>

              <h1 className="wedding-title">{t.title}</h1>

              <div className="couple-names">
                <span>{wedding.bride}</span>
                <span className="and-symbol">&</span>
                <span>{wedding.groom}</span>
              </div>

              <p className="wedding-subtitle">{t.subtitle}</p>
              <p className="invitation-message">{t.message}</p>
            </section>

            {/* Live Tilak & Wedding Countdown */}
            <Countdown
              targetDate={wedding.weddingDate || weddingData.weddingDate}
              tilakDate={wedding.tilakDate || "2027-02-11T12:00:00+05:30"}
              language={language}
            />

            {/* Wedding Events Timeline */}
            <section id="events">
              <EventTimeline
                events={wedding.events || weddingData.events}
                language={language}
              />
            </section>

            {/* Family Introduction */}
            <FamilySection
              families={wedding.families || weddingData.families}
              language={language}
            />

            {/* Interactive & Dynamic Function Photo Gallery */}
            <Gallery language={language} />

            {/* Tilak & Wedding Venues */}
            <section className="venue-section" id="venue">
              <p className="section-kicker">
                {language === "hi" ? "समारोह स्थान" : "Celebration Venues"}
              </p>
              <h2 className="section-heading">{t.venue}</h2>

              <div className="venue-grid">
                <div className="venue-card">
                  <div className="venue-icon">💍</div>
                  <h3>{language === "hi" ? "शुभ तिलक समारोह स्थल" : "Tilak Ceremony Venue"}</h3>
                  <p className="venue-date-tag">
                    {language === "hi" ? "11 फरवरी 2027" : "11 February 2027"}
                  </p>
                  <p className="venue-text">
                    {language === "hi"
                      ? wedding.tilakVenue?.hindi || weddingData.tilakVenue.hindi
                      : wedding.tilakVenue?.english || weddingData.tilakVenue.english}
                  </p>
                  <a
                    className="venue-map-btn"
                    href={
                      wedding.tilakVenue?.mapUrl ||
                      weddingData.tilakVenue.mapUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {language === "hi" ? "Google Maps पर देखें" : "Open in Google Maps"}
                  </a>
                </div>

                <div className="venue-card">
                  <div className="venue-icon">📍</div>
                  <h3>{language === "hi" ? "शुभ विवाह समारोह स्थल" : "Wedding Ceremony Venue"}</h3>
                  <p className="venue-date-tag">
                    {language === "hi" ? "16 फरवरी 2027" : "16 February 2027"}
                  </p>
                  <p className="venue-text">{t.venueText}</p>
                  <a
                    className="venue-map-btn"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.venueText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {language === "hi" ? "Google Maps पर देखें" : "Open in Google Maps"}
                  </a>
                </div>
              </div>
            </section>

            <MusicPlayer language={language} />

            <section id="rsvp">
              <RSVPForm language={language} />
            </section>

            <section id="wishes">
              <GuestWishes language={language} />
            </section>

            <div className="share-invite-section">
              <ShareInvite language={language} />
            </div>

            {/* Footer */}
            <footer className="wedding-footer">
              <div className="footer-decoration">✦ ❈ ✦</div>

              <p>{t.footer}</p>

              <h2>
                {wedding.bride} & {wedding.groom}
              </h2>

              <p className="footer-year">
                © {wedding.year} | Wedding Celebration
              </p>

              <button
                type="button"
                className="revisit-welcome-btn"
                onClick={() => {
                  setEntered(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {language === "hi" ? "स्वागत कार्ड फिर देखें" : "Replay Welcome Card"}
              </button>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicInvitation />} />

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route element={<ProtectedAdminRoute />}>
        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
