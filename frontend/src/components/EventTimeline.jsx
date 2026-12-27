
import { motion } from "framer-motion";

export default function EventTimeline({ events, language }) {
    return (
        <section className="timeline-section">
            <div className="section-heading">
                <span>✧ ❈ ✧</span>
                <h2>
                    {language === "hi"
                        ? "शुभ विवाह कार्यक्रम"
                        : "Wedding Celebrations"}
                </h2>
                <p>
                    {language === "hi"
                        ? "हर रस्म के साथ खुशियों का नया रंग"
                        : "Every ceremony brings a new memory"}
                </p>
            </div>

            <div className="timeline">
                {events.map((event, index) => (
                    <motion.article
                        key={event.id}
                        className={`timeline-item ${index % 2 === 0 ? "left" : "right"
                            }`}
                        initial={{ opacity: 0, x: index % 2 === 0 ? -35 : 35 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="timeline-dot">
                            {event.icon}
                        </div>

                        <div className="timeline-card">
                            <span className="timeline-number">
                                EVENT 0{index + 1}
                            </span>

                            <h3>
                                {language === "hi"
                                    ? event.name
                                    : event.english}
                            </h3>

                            <p>
                                {new Date(
                                    `${event.date}T12:00:00+05:30`
                                ).toLocaleDateString(
                                    language === "hi" ? "hi-IN" : "en-IN",
                                    {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                        timeZone: "Asia/Kolkata",
                                    }
                                )}
                            </p>

                            <div className="gold-line" />

                            <p className="event-description">
                                {language === "hi"
                                    ? event.description
                                    : event.englishDescription}
                            </p>
                        </div>
                    </motion.article>
                ))}
            </div>
        </section>
    );
}
