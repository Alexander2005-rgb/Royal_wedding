
import { Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function FamilySection({ families, language }) {
    return (
        <section className="family-section">
            <div className="section-heading">
                <span>✧ ❈ ✧</span>

                <h2>
                    {language === "hi"
                        ? "दो परिवार, एक रिश्ता"
                        : "Two Families, One Celebration"}
                </h2>

                <p>
                    {language === "hi"
                        ? "परिवार के आशीर्वाद के साथ"
                        : "With the blessings of our families"}
                </p>
            </div>

            <div className="family-grid">
                {[
                    {
                        title: language === "hi"
                            ? "वधू पक्ष"
                            : "Bride's Family",
                        members: families.bride,
                    },
                    {
                        title: language === "hi"
                            ? "वर पक्ष"
                            : "Groom's Family",
                        members: families.groom,
                    },
                ].map((family, index) => (
                    <motion.div
                        className="family-card"
                        key={family.title}
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.2 }}
                    >
                        <Heart className="family-heart" />

                        <h3>{family.title}</h3>

                        {family.members.map((member, i) => (
                            <p key={i}>{member}</p>
                        ))}
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
