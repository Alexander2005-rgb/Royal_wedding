import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Heart,
    Camera,
    Flower2,
    Palette,
    MessageSquareHeart,
    ChevronRight,
} from "lucide-react";
import axios from "axios";
import useCountdown from "../hooks/useCountdown";
import { API_BASE, API_ORIGIN } from "../config/apiConfig";
import MarriagePandal from "./MarriagePandal";
import BouquetOfLights3D from "./BouquetOfLights3D";

const GROOM_FACE_CROP = { sx: 155, sy: 165, sw: 570, sh: 685 };
const BRIDE_FACE_CROP = { sx: 415, sy: 225, sw: 250, sh: 295 };

const THEMES = [
    { id: "maroon", hi: "शाही मरून", en: "Royal Maroon", dot: "#7c1d2e" },
    { id: "haldi", hi: "हल्दी सुनहरा", en: "Haldi Gold", dot: "#d97706" },
    { id: "mehendi", hi: "मेहंदी हरा", en: "Mehendi Emerald", dot: "#15803d" },
];

const POETIC_LINES = [
    {
        hi: "दो परिवारों का पावन मिलन, खुशियों और आशीर्वाद का संगम।",
        en: "Two souls, two families, united in love and timeless grace.",
    },
    {
        hi: "मंगलम भगवान विष्णुः, मंगलम गरुड़ध्वजः — शुभ विवाह की मंगल बेला।",
        en: "Blessed by tradition, celebrated with joy, cherished forever.",
    },
    {
        hi: "हल्दी की खुशबू, मेहंदी का रंग और सात फेरों का अटूट बंधन।",
        en: "From vibrant Haldi & Mehendi to sacred vows for eternity.",
    },
];

export default function WelcomeHero({
    wedding,
    language,
    t,
    guestName,
    setGuestName,
    theme,
    setTheme,
    onEnter,
}) {
    const [unsealed, setUnsealed] = useState(false);
    const [genProgress, setGenProgress] = useState(0);
    const [opening, setOpening] = useState(false);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [spot, setSpot] = useState({ x: 50, y: 50 });
    const [blessingBurst, setBlessingBurst] = useState([]);
    const [blessingCount, setBlessingCount] = useState(27);
    const [lineIdx, setLineIdx] = useState(0);
    const [photos, setPhotos] = useState([]);
    const [wishes, setWishes] = useState([]);
    const [wishIdx, setWishIdx] = useState(0);

    const tilakTime = useCountdown(wedding.tilakDate || "2027-02-11T12:00:00+05:30");
    const weddingTime = useCountdown(wedding.weddingDate);

    useEffect(() => {
        if (unsealed) return;
        const timer = setInterval(() => {
            setGenProgress((p) => {
                if (p >= 100) {
                    clearInterval(timer);
                    return 100;
                }
                return p + 5;
            });
        }, 45);
        return () => clearInterval(timer);
    }, [unsealed]);

    useEffect(() => {
        axios
            .get(`${API_BASE}/photos`)
            .then((res) => setPhotos((res.data?.photos || []).slice(0, 6)))
            .catch(() => { });

        axios
            .get(`${API_BASE}/wishes`)
            .then((res) => {
                const list = res.data?.wishes || [];
                if (list.length > 0) setWishes(list);
            })
            .catch(() => { });
    }, []);

    useEffect(() => {
        if (wishes.length <= 1) return;
        const timer = setInterval(() => {
            setWishIdx((prev) => (prev + 1) % wishes.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [wishes.length]);

    const handleMouseMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;
        setTilt({ x: (relY - 0.5) * -5, y: (relX - 0.5) * 5 });
        setSpot({ x: Math.round(relX * 100), y: Math.round(relY * 100) });
    };

    const handleMouseLeave = () => {
        setTilt({ x: 0, y: 0 });
        setSpot({ x: 50, y: 50 });
    };

    const triggerBlessingBurst = () => {
        setBlessingCount((c) => c + 1);
        const batch = Array.from({ length: 14 }, (_, idx) => ({
            id: `${Date.now()}-${idx}`,
            x: (Math.random() - 0.5) * 320,
            y: -90 - Math.random() * 170,
            rotate: (Math.random() - 0.5) * 240,
            emoji: ["🌸", "🌺", "✨", "💛", "🪷", "🎉"][idx % 6],
        }));
        setBlessingBurst(batch);
        setTimeout(() => setBlessingBurst([]), 1200);
    };

    const handleOpen = () => {
        setOpening(true);
        setTimeout(() => {
            onEnter();
        }, 550);
    };

    const greetingText = guestName.trim()
        ? language === "hi"
            ? `प्रिय ${guestName.trim()} जी, आपका हार्दिक स्वागत है!`
            : `Dear ${guestName.trim()}, you are warmly welcomed!`
        : null;

    return (
        <main className={`welcome-screen theme-${theme}`}>
            {/* Stage 1: Futuristic Dual-Gate Live Pandal Generation */}
            <AnimatePresence>
                {!unsealed && (
                    <motion.div
                        className="royal-seal-overlay futuristic-gate"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        {/* Left Futuristic Gate */}
                        <motion.div
                            className="seal-curtain left"
                            exit={{ x: "-100%" }}
                            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                        >
                            <div className="futuristic-grid" />
                            <div className="futuristic-scanline" />
                            <div className="holo-pillar left-pillar">
                                <span className="holo-node" />
                                <span className="holo-beam" />
                                <span className="holo-node" />
                            </div>
                            <div className="gate-hud left-hud">
                                <span className="hud-tag">◈ MANDAP CORE</span>
                                <span className="hud-value">
                                    {genProgress < 100
                                        ? `GENERATING ${genProgress}%`
                                        : "PANDAL ONLINE"}
                                </span>
                                <span className="hud-sub">💍 TILAK • 11 FEB {wedding.year}</span>
                            </div>
                            <BouquetOfLights3D side="left" />
                            <div className="holo-arch left-arch" />
                        </motion.div>

                        {/* Right Futuristic Gate */}
                        <motion.div
                            className="seal-curtain right"
                            exit={{ x: "100%" }}
                            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                        >
                            <div className="futuristic-grid" />
                            <div className="futuristic-scanline reverse" />
                            <div className="holo-pillar right-pillar">
                                <span className="holo-node" />
                                <span className="holo-beam" />
                                <span className="holo-node" />
                            </div>
                            <div className="gate-hud right-hud">
                                <span className="hud-tag">◈ ROYAL PORTAL</span>
                                <span className="hud-value">
                                    {genProgress < 100 ? "SYNCING LIGHTS..." : "LIGHTS READY"}
                                </span>
                                <span className="hud-sub">❤️ VIVAH • 16 FEB {wedding.year}</span>
                            </div>
                            <BouquetOfLights3D side="right" />
                            <div className="holo-arch right-arch" />
                        </motion.div>

                        {/* Center Holographic Seal & Couple Projection */}
                        <motion.div
                            className="seal-center-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 1.15, opacity: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <div className="futuristic-status-pill">
                                <span className="status-pulse-dot" />
                                <span>
                                    {genProgress < 100
                                        ? language === "hi"
                                            ? `लाइव विवाह पांडाल तैयार हो रहा है... ${genProgress}%`
                                            : `GENERATING LIVE PANDAL... ${genProgress}%`
                                        : language === "hi"
                                            ? "✨ लाइव विवाह पांडाल तैयार है"
                                            : "✨ LIVE MARRIAGE PANDAL READY"}
                                </span>
                            </div>

                            <p className="ganesh-text">{t.blessing}</p>

                            <h2 className="seal-couple">
                                {wedding.bride} <span>&amp;</span> {wedding.groom}
                            </h2>

                            <div className="gen-progress-track" aria-hidden="true">
                                <div
                                    className="gen-progress-fill"
                                    style={{ width: `${genProgress}%` }}
                                />
                            </div>

                            <p className="seal-hint">
                                {language === "hi"
                                    ? "पांडाल में प्रवेश करने के लिए खोलें पर क्लिक करें"
                                    : "Tap OPEN to enter the live marriage pandal"}
                            </p>

                            <div className="orbital-seal-wrap">
                                <span className="orbital-ring outer" />
                                <span className="orbital-ring inner" />

                                <motion.button
                                    type="button"
                                    className="royal-wax-seal futuristic-seal"
                                    onClick={() => setUnsealed(true)}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.92 }}
                                    animate={{
                                        boxShadow: [
                                            "0 0 22px rgba(250, 204, 21, 0.45), inset 0 0 18px rgba(255,255,255,0.25)",
                                            "0 0 48px rgba(250, 204, 21, 0.9), inset 0 0 24px rgba(255,255,255,0.45)",
                                            "0 0 22px rgba(250, 204, 21, 0.45), inset 0 0 18px rgba(255,255,255,0.25)",
                                        ],
                                    }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                >
                                    <span>🪷</span>
                                    <small>{language === "hi" ? "खोलें" : "OPEN"}</small>
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stage 2: Interactive Dynamic Welcome Card */}
            <motion.div
                className={`welcome-card ${opening ? "opening" : ""}`}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                initial={{ opacity: 0, y: 28, scale: 0.94 }}
                animate={
                    opening
                        ? { opacity: 0, scale: 1.06, y: -24 }
                        : {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            rotateX: tilt.x,
                            rotateY: tilt.y,
                        }
                }
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{
                    transformPerspective: 1000,
                    "--spot-x": `${spot.x}%`,
                    "--spot-y": `${spot.y}%`,
                }}
            >
                <div className="ornament ornament-top">❈ ❈ ❈</div>

                {/* Live Royal Theme Switcher */}
                <div className="welcome-theme-bar" role="group" aria-label="Theme selector">
                    <Palette size={13} />
                    {THEMES.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            className={`theme-chip ${theme === item.id ? "active" : ""}`}
                            onClick={() => setTheme(item.id)}
                        >
                            <span
                                className="theme-dot"
                                style={{ backgroundColor: item.dot }}
                            />
                            <span>{language === "hi" ? item.hi : item.en}</span>
                        </button>
                    ))}
                </div>

                <motion.div
                    className="welcome-emblem"
                    animate={{ y: [0, -6, 0], rotate: [0, 2, -2, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                    🪷
                </motion.div>

                <p className="ganesh-text">{t.blessing}</p>

                {/* Animated Interactive Shimmer Line */}
                <div className="interactive-gold-line" aria-hidden="true">
                    <span className="line-wing" />
                    <motion.span
                        className="line-gem"
                        animate={{ rotate: [0, 180, 360], scale: [1, 1.2, 1] }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                    >
                        ✦
                    </motion.span>
                    <span className="line-wing" />
                </div>

                <p className="invitation-text">{t.invitation}</p>

                <h1 className="wedding-title">{t.title}</h1>

                <div className="couple-names">
                    <span>{wedding.bride}</span>
                    <motion.span
                        className="and-symbol"
                        animate={{ scale: [1, 1.22, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                    >
                        <Heart size={22} fill="currentColor" />
                    </motion.span>
                    <span>{wedding.groom}</span>
                </div>

                <p className="wedding-subtitle">{t.subtitle}</p>

                {/* Live Interactive Marriage Pandal */}
                <MarriagePandal
                    bride={wedding.bride}
                    groom={wedding.groom}
                    language={language}
                />

                {/* Clickable Interactive Poetic Line & Divider */}
                <button
                    type="button"
                    className="interactive-line-box"
                    onClick={() => setLineIdx((prev) => (prev + 1) % POETIC_LINES.length)}
                    title={language === "hi" ? "अगली पंक्ति देखने के लिए क्लिक करें" : "Click for next blessing line"}
                >
                    <div className="interactive-gold-line compact">
                        <span className="line-wing" />
                        <span className="line-gem">❖</span>
                        <span className="line-wing" />
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={lineIdx}
                            className="poetic-line-text"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.25 }}
                        >
                            “{language === "hi" ? POETIC_LINES[lineIdx].hi : POETIC_LINES[lineIdx].en}”
                        </motion.p>
                    </AnimatePresence>
                    <span className="poetic-line-hint">
                        {language === "hi" ? "✨ अगली शुभ पंक्ति के लिए टैप करें" : "✨ Tap for another blessing line"}
                    </span>
                </button>

                {/* Dual Live Countdowns: 1. Tilak Ceremony, 2. Wedding Ceremony */}
                <div className="welcome-dual-countdown">
                    <div className="welcome-countdown-box">
                        <div className="countdown-box-header">
                            <span>💍 {language === "hi" ? "तिलक समारोह" : "Tilak Ceremony"}</span>
                            <small>{language === "hi" ? "11 फरवरी 2027" : "11 Feb 2027"}</small>
                        </div>
                        {tilakTime.completed ? (
                            <p className="countdown-done-text">
                                {language === "hi" ? "आज शुभ तिलक है!" : "Today is Tilak!"}
                            </p>
                        ) : (
                            <div className="welcome-countdown-strip" aria-label="Tilak countdown">
                                <div>
                                    <strong>{String(tilakTime.days).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "दिन" : "Days"}</span>
                                </div>
                                <div>
                                    <strong>{String(tilakTime.hours).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "घंटे" : "Hrs"}</span>
                                </div>
                                <div>
                                    <strong>{String(tilakTime.minutes).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "मिनट" : "Min"}</span>
                                </div>
                                <div>
                                    <strong>{String(tilakTime.seconds).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "सेकंड" : "Sec"}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="welcome-countdown-box">
                        <div className="countdown-box-header">
                            <span>❤️ {language === "hi" ? "शुभ विवाह" : "Wedding Ceremony"}</span>
                            <small>{language === "hi" ? "16 फरवरी 2027" : "16 Feb 2027"}</small>
                        </div>
                        {weddingTime.completed ? (
                            <p className="countdown-done-text">
                                {language === "hi" ? "आज शुभ विवाह है!" : "Today is the Wedding!"}
                            </p>
                        ) : (
                            <div className="welcome-countdown-strip" aria-label="Wedding countdown">
                                <div>
                                    <strong>{String(weddingTime.days).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "दिन" : "Days"}</span>
                                </div>
                                <div>
                                    <strong>{String(weddingTime.hours).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "घंटे" : "Hrs"}</span>
                                </div>
                                <div>
                                    <strong>{String(weddingTime.minutes).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "मिनट" : "Min"}</span>
                                </div>
                                <div>
                                    <strong>{String(weddingTime.seconds).padStart(2, "0")}</strong>
                                    <span>{language === "hi" ? "सेकंड" : "Sec"}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Dynamic Function Photos Mini-Strip */}
                {photos.length > 0 && (
                    <div className="welcome-photo-strip" onClick={handleOpen} role="button" tabIndex={0}>
                        <div className="strip-label">
                            <Camera size={13} />{" "}
                            {language === "hi" ? "ताज़ा समारोह की झलक" : "Live Function Moments"}
                        </div>
                        <div className="strip-thumbs">
                            {photos.map((p) => (
                                <img
                                    key={p._id}
                                    src={`${API_ORIGIN}${p.imageUrl}`}
                                    alt={p.functionName}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Live Approved Guest Wishes Ticker */}
                {wishes.length > 0 && (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={wishes[wishIdx]?._id || wishIdx}
                            className="welcome-wish-ticker"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                        >
                            <MessageSquareHeart size={14} />
                            <span>
                                “{wishes[wishIdx]?.message}” — <strong>{wishes[wishIdx]?.name}</strong>
                            </span>
                        </motion.div>
                    </AnimatePresence>
                )}

                {/* Interactive Guest Personalization */}
                <div className="welcome-guest-box">
                    <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={
                            language === "hi"
                                ? "अपना नाम लिखें (व्यक्तिगत स्वागत के लिए)"
                                : "Enter your name for a personal welcome"
                        }
                        aria-label="Guest name"
                    />
                    {greetingText && (
                        <motion.p
                            className="welcome-personal-greeting"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            ✨ {greetingText}
                        </motion.p>
                    )}
                </div>

                <p className="invitation-message">{t.message}</p>

                <div className="welcome-cta-row">
                    <motion.button
                        type="button"
                        className="enter-button"
                        onClick={handleOpen}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.96 }}
                    >
                        <Sparkles size={17} />
                        <span>{t.enter}</span>
                        <ChevronRight size={17} />
                    </motion.button>

                    <div className="blessing-burst-wrap">
                        <motion.button
                            type="button"
                            className="shower-petals-btn"
                            onClick={triggerBlessingBurst}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.93 }}
                        >
                            <Flower2 size={16} />
                            <span>
                                {language === "hi" ? "पुष्प वर्षा" : "Shower Blessings"} ({blessingCount})
                            </span>
                        </motion.button>

                        {blessingBurst.map((item) => (
                            <motion.span
                                key={item.id}
                                className="burst-particle"
                                initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                                animate={{
                                    opacity: 0,
                                    x: item.x,
                                    y: item.y,
                                    rotate: item.rotate,
                                    scale: 1.4,
                                }}
                                transition={{ duration: 1.1, ease: "easeOut" }}
                            >
                                {item.emoji}
                            </motion.span>
                        ))}
                    </div>
                </div>

                <div className="ornament ornament-bottom">❈ ❈ ❈</div>
            </motion.div>
        </main>
    );
}
