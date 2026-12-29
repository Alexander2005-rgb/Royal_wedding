import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Lightbulb, Flower2, Bell } from "lucide-react";

export default function MarriagePandal({ bride, groom, language }) {
    const [lightsOn, setLightsOn] = useState(true);
    const [agniBoost, setAgniBoost] = useState(false);
    const [bellSwing, setBellSwing] = useState(0);
    const [pandalPetals, setPandalPetals] = useState([]);

    const playBellChime = () => {
        setBellSwing((c) => c + 1);
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(528, now + 0.9);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 1.15);
        } catch {
            // Ignore audio errors if blocked by browser policy
        }
    };

    const showerPandalPetals = () => {
        const batch = Array.from({ length: 18 }, (_, i) => ({
            id: `${Date.now()}-${i}`,
            left: 8 + Math.random() * 84,
            delay: Math.random() * 0.35,
            emoji: ["🌼", "🌸", "🌺", "🪷", "✨"][i % 5],
        }));
        setPandalPetals(batch);
        setTimeout(() => setPandalPetals([]), 2200);
    };

    const bulbCount = 15;

    return (
        <div className={`pandal-stage ${lightsOn ? "lights-on" : "lights-off"}`}>
            <div className="pandal-header-bar">
                <span className="pandal-live-badge">
                    <span className="live-dot" />
                    {language === "hi" ? "लाइव विवाह पांडाल" : "LIVE MARRIAGE PANDAL"}
                </span>
                <span className="pandal-subtitle">
                    {language === "hi"
                        ? "पांडाल पर क्लिक करें या नीचे से सजाएँ"
                        : "Interact with the live mandap below"}
                </span>
            </div>

            {/* Interactive Pandal Visual */}
            <div
                className="pandal-canvas"
                onClick={showerPandalPetals}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") showerPandalPetals();
                }}
                aria-label="Interactive marriage pandal"
            >
                {/* Twinkling Fairy Lights (Jhalar) */}
                <div className="pandal-jhalar" aria-hidden="true">
                    {Array.from({ length: bulbCount }).map((_, idx) => (
                        <span
                            key={idx}
                            className={`jhalar-bulb ${idx % 2 === 0 ? "warm" : "gold"}`}
                            style={{ animationDelay: `${idx * 0.14}s` }}
                        />
                    ))}
                </div>

                {/* Top Royal Canopy + Swaying Marigold Toran */}
                <div className="pandal-canopy">
                    <div className="canopy-drape left" />
                    <div className="canopy-crown">
                        <span>🪷</span>
                        <strong>{language === "hi" ? "शुभ विवाह मंडप" : "SHUBH VIVAH MANDAP"}</strong>
                        <span>🪷</span>
                    </div>
                    <div className="canopy-drape right" />
                </div>

                {/* Hanging Garlands & Interactive Brass Bell */}
                <div className="pandal-garlands" aria-hidden="true">
                    <motion.span
                        className="garland-drop"
                        animate={{ rotate: [-3, 3, -3] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        🌼🌺🌼
                    </motion.span>

                    <motion.button
                        type="button"
                        className="pandal-bell-btn"
                        key={bellSwing}
                        initial={{ rotate: 0 }}
                        animate={{ rotate: bellSwing > 0 ? [-18, 16, -10, 6, 0] : [0, 3, -3, 0] }}
                        transition={{ duration: bellSwing > 0 ? 0.9 : 4, repeat: bellSwing > 0 ? 0 : Infinity }}
                        onClick={(e) => {
                            e.stopPropagation();
                            playBellChime();
                        }}
                        title={language === "hi" ? "मंगल घंटी बजाएँ" : "Ring auspicious bell"}
                    >
                        🔔
                    </motion.button>

                    <motion.span
                        className="garland-drop"
                        animate={{ rotate: [3, -3, 3] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                        🌼🌺🌼
                    </motion.span>
                </div>

                {/* Pillars & Center Mandap Stage */}
                <div className="pandal-interior">
                    <div className="pandal-pillar left">
                        <span className="pillar-cap" />
                        <span className="pillar-garland">🌸</span>
                    </div>

                    <div className="pandal-center-altar">
                        <div className="pandal-couple-banner">
                            <span>👰 {bride}</span>
                            <span className="pandal-varmala">💐</span>
                            <span>{groom} 🤵</span>
                        </div>

                        {/* Glowing Sacred Havan Kund / Agni */}
                        <motion.div
                            className={`havan-kund ${agniBoost ? "boosted" : ""}`}
                            animate={{ scale: agniBoost ? [1, 1.08, 1] : [1, 1.03, 1] }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                        >
                            <motion.div
                                className="havan-flame"
                                animate={{
                                    scaleY: agniBoost ? [1.2, 1.45, 1.2] : [0.95, 1.15, 0.95],
                                    opacity: [0.88, 1, 0.88],
                                }}
                                transition={{ duration: 0.9, repeat: Infinity }}
                            >
                                🔥
                            </motion.div>
                            <div className="havan-base">
                                {language === "hi" ? "पावन अग्नि" : "Sacred Agni"}
                            </div>
                        </motion.div>
                    </div>

                    <div className="pandal-pillar right">
                        <span className="pillar-cap" />
                        <span className="pillar-garland">🌸</span>
                    </div>
                </div>

                {/* Falling Petals inside Pandal */}
                {pandalPetals.map((petal) => (
                    <motion.span
                        key={petal.id}
                        className="pandal-falling-petal"
                        style={{ left: `${petal.left}%` }}
                        initial={{ y: -20, opacity: 1, rotate: 0 }}
                        animate={{ y: 220, opacity: 0, rotate: 220 }}
                        transition={{ duration: 1.8, delay: petal.delay, ease: "easeIn" }}
                    >
                        {petal.emoji}
                    </motion.span>
                ))}
            </div>

            {/* Pandal Interactive Controls */}
            <div className="pandal-controls">
                <button
                    type="button"
                    className={`pandal-ctrl-btn ${lightsOn ? "active" : ""}`}
                    onClick={() => setLightsOn((prev) => !prev)}
                >
                    <Lightbulb size={14} />
                    <span>{language === "hi" ? (lightsOn ? "लाइट्स चालू" : "लाइट्स बंद") : (lightsOn ? "Lights On" : "Lights Off")}</span>
                </button>

                <button
                    type="button"
                    className={`pandal-ctrl-btn ${agniBoost ? "active" : ""}`}
                    onClick={() => setAgniBoost((prev) => !prev)}
                >
                    <Flame size={14} />
                    <span>{language === "hi" ? "पावन अग्नि" : "Sacred Agni"}</span>
                </button>

                <button
                    type="button"
                    className="pandal-ctrl-btn"
                    onClick={playBellChime}
                >
                    <Bell size={14} />
                    <span>{language === "hi" ? "मंगल घंटी" : "Ring Bell"}</span>
                </button>

                <button
                    type="button"
                    className="pandal-ctrl-btn"
                    onClick={showerPandalPetals}
                >
                    <Flower2 size={14} />
                    <span>{language === "hi" ? "पुष्प वर्षा" : "Shower Petals"}</span>
                </button>
            </div>
        </div>
    );
}
