import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import api from "../services/api";

export default function GuestWishes({ language }) {
    const isHindi = language === "hi";

    const [name, setName] = useState("");
    const [message, setMessage] = useState("");
    const [wishes, setWishes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        const fetchWishes = async () => {
            try {
                const response = await api.get("/wishes");
                setWishes(response.data.wishes || []);
            } catch (error) {
                setNotice(
                    isHindi
                        ? "शुभकामनाएँ लोड नहीं हो सकीं।"
                        : "Could not load wishes."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchWishes();
    }, [isHindi]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setNotice("");

        const cleanName = name.trim();
        const cleanMessage = message.trim();

        if (!cleanName || !cleanMessage) return;

        setSubmitting(true);

        try {
            await api.post("/wishes", {
                name: cleanName,
                message: cleanMessage,
            });

            setName("");
            setMessage("");

            setNotice(
                isHindi
                    ? "आपकी शुभकामनाएँ प्राप्त हुईं। स्वीकृति के बाद दिखाई देंगी।"
                    : "Your wishes have been received and will appear after approval."
            );
        } catch (error) {
            setNotice(
                error.response?.data?.message ||
                (isHindi ? "शुभकामनाएँ भेजने में समस्या हुई।" : "Could not submit your wishes.")
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="wishes-section" id="wishes">
            <p className="section-kicker">
                {isHindi ? "आपका आशीर्वाद" : "Your Blessings"}
            </p>

            <h2 className="section-heading">
                {isHindi ? "शुभकामनाएँ लिखें" : "Leave Your Wishes"}
            </h2>

            <form className="wishes-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder={isHindi ? "आपका नाम" : "Your name"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                    required
                />

                <textarea
                    placeholder={
                        isHindi
                            ? "नवविवाहित जोड़े के लिए शुभकामना संदेश..."
                            : "Write your wishes for the couple..."
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={300}
                    rows={4}
                    required
                />

                <button
                    type="submit"
                    className="royal-button"
                    disabled={submitting}
                >
                    <Send size={16} />
                    {submitting
                        ? isHindi ? "भेजा जा रहा है..." : "Sending..."
                        : isHindi ? "शुभकामनाएँ भेजें" : "Send Wishes"}
                </button>

                {notice && (
                    <p className="form-notice" role="status">
                        {notice}
                    </p>
                )}
            </form>

            <div className="wishes-list">
                {loading ? (
                    <p>{isHindi ? "लोड हो रहा है..." : "Loading wishes..."}</p>
                ) : wishes.length === 0 ? (
                    <p>
                        {isHindi
                            ? "अभी कोई स्वीकृत शुभकामना नहीं है।"
                            : "No approved wishes yet."}
                    </p>
                ) : (
                    wishes.map((wish) => (
                        <motion.article
                            className="wish-card"
                            key={wish._id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <h3>{wish.name}</h3>
                            <p>{wish.message}</p>
                        </motion.article>
                    ))
                )}
            </div>
        </section>
    );
}