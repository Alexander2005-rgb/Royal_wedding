import { useState } from "react";
import { motion } from "framer-motion";
import useCountdown from "../hooks/useCountdown";

export default function Countdown({
    targetDate,
    tilakDate = "2027-02-11T12:00:00+05:30",
    language,
}) {
    const [activeMode, setActiveMode] = useState("tilak");

    const activeDate = activeMode === "tilak" ? tilakDate : targetDate;
    const time = useCountdown(activeDate);

    const units = [
        { key: "days", hi: "दिन", en: "Days" },
        { key: "hours", hi: "घंटे", en: "Hours" },
        { key: "minutes", hi: "मिनट", en: "Minutes" },
        { key: "seconds", hi: "सेकंड", en: "Seconds" },
    ];

    const formattedDate = new Date(activeDate).toLocaleDateString(
        language === "hi" ? "hi-IN" : "en-IN",
        { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }
    );

    return (
        <section className="countdown-section">
            <p className="countdown-subtitle">
                {activeMode === "tilak"
                    ? language === "hi"
                        ? "शुभ तिलक समारोह का पावन समय निकट है"
                        : "The auspicious Tilak Ceremony is approaching"
                    : language === "hi"
                        ? "शुभ विवाह का शुभ समय निकट है"
                        : "The beautiful wedding celebration is approaching"}
            </p>

            <h2>
                {activeMode === "tilak"
                    ? language === "hi"
                        ? "तिलक समारोह उल्टी गिनती"
                        : "Tilak Ceremony Countdown"
                    : language === "hi"
                        ? "विवाह उल्टी गिनती शुरू"
                        : "Wedding Countdown"}
            </h2>

            <div className="countdown-mode-tabs" role="tablist" aria-label="Select ceremony countdown">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeMode === "tilak"}
                    className={`countdown-tab ${activeMode === "tilak" ? "active" : ""}`}
                    onClick={() => setActiveMode("tilak")}
                >
                    💍 {language === "hi" ? "तिलक समारोह" : "Tilak Ceremony"}
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeMode === "wedding"}
                    className={`countdown-tab ${activeMode === "wedding" ? "active" : ""}`}
                    onClick={() => setActiveMode("wedding")}
                >
                    ❤️ {language === "hi" ? "विवाह समारोह" : "Wedding Ceremony"}
                </button>
            </div>

            {time.completed ? (
                <h3 className="countdown-complete">
                    {activeMode === "tilak"
                        ? language === "hi"
                            ? "आज है शुभ तिलक समारोह!"
                            : "Today is the Tilak Ceremony!"
                        : language === "hi"
                            ? "आज है शुभ विवाह का दिन!"
                            : "Today is the wedding day!"}
                </h3>
            ) : (
                <div className="countdown-grid">
                    {units.map((unit, index) => (
                        <motion.div
                            key={`${activeMode}-${unit.key}`}
                            className="countdown-box"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <strong>
                                {String(time[unit.key]).padStart(2, "0")}
                            </strong>
                            <span>
                                {language === "hi" ? unit.hi : unit.en}
                            </span>
                        </motion.div>
                    ))}
                </div>
            )}

            <p className="countdown-date">
                ✧ {formattedDate} ✧
            </p>
        </section>
    );
}
