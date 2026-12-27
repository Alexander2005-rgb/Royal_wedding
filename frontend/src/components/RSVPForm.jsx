import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import api from "../services/api";
import { weddingData } from "../data/weddingData";

export default function RSVPForm({ language }) {
    const isHindi = language === "hi";

    const [form, setForm] = useState({
        name: "",
        phone: "",
        attendance: "attending",
        guests: "1",
        event: "Wedding Ceremony",
        message: "",
    });

    const [loading, setLoading] = useState(false);
    const [notice, setNotice] = useState("");
    const [success, setSuccess] = useState(false);

    const updateField = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setNotice("");
        setSuccess(false);

        if (!/^[0-9]{10}$/.test(form.phone)) {
            setNotice(
                isHindi
                    ? "कृपया सही 10 अंकों का मोबाइल नंबर भरें।"
                    : "Please enter a valid 10-digit mobile number."
            );
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/rsvp", {
                ...form,
                guests: Number(form.guests),
            });

            setSuccess(true);
            setNotice(
                response.data.message ||
                (isHindi ? "आपका RSVP प्राप्त हुआ!" : "Your RSVP has been received!")
            );

            setForm({
                name: "",
                phone: "",
                attendance: "attending",
                guests: "1",
                event: "Wedding Ceremony",
                message: "",
            });
        } catch (error) {
            setNotice(
                error.response?.data?.message ||
                (isHindi
                    ? "RSVP जमा नहीं हो सका। कृपया पुनः प्रयास करें।"
                    : "Could not submit RSVP. Please try again.")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="rsvp-section" id="rsvp">
            <p className="section-kicker">
                {isHindi ? "आपकी उपस्थिति" : "Your Presence"}
            </p>

            <h2 className="section-heading">
                {isHindi ? "अपनी उपस्थिति की पुष्टि करें" : "Confirm Your Attendance"}
            </h2>

            <motion.form
                className="rsvp-form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <label>
                    {isHindi ? "पूरा नाम" : "Full Name"}
                    <input
                        name="name"
                        value={form.name}
                        onChange={updateField}
                        maxLength={60}
                        required
                    />
                </label>

                <label>
                    {isHindi ? "मोबाइल नंबर" : "Mobile Number"}
                    <input
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                            setForm((current) => ({
                                ...current,
                                phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                            }))
                        }
                        inputMode="numeric"
                        placeholder="10-digit mobile number"
                        required
                    />
                </label>

                <label>
                    {isHindi ? "क्या आप समारोह में आएँगे?" : "Will you attend?"}
                    <select
                        name="attendance"
                        value={form.attendance}
                        onChange={updateField}
                    >
                        <option value="attending">
                            {isHindi ? "हाँ, अवश्य आएँगे" : "Yes, I will attend"}
                        </option>
                        <option value="not-attending">
                            {isHindi ? "क्षमा करें, नहीं आ पाएँगे" : "Sorry, I cannot attend"}
                        </option>
                    </select>
                </label>

                {form.attendance === "attending" && (
                    <label>
                        {isHindi ? "कुल मेहमान" : "Number of Guests"}
                        <select
                            name="guests"
                            value={form.guests}
                            onChange={updateField}
                        >
                            {Array.from({ length: 20 }, (_, i) => i + 1).map((number) => (
                                <option key={number} value={number}>
                                    {number}
                                </option>
                            ))}
                        </select>
                    </label>
                )}

                <label>
                    {isHindi ? "किस कार्यक्रम में आएँगे?" : "Event"}
                    <select
                        name="event"
                        value={form.event}
                        onChange={updateField}
                    >
                        <option value="Wedding Ceremony">
                            {isHindi ? "विवाह समारोह" : "Wedding Ceremony"}
                        </option>

                        {weddingData.events.map((item) => (
                            <option key={item.id} value={item.english}>
                                {isHindi ? item.name : item.english}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    {isHindi ? "संदेश (वैकल्पिक)" : "Message (Optional)"}
                    <textarea
                        name="message"
                        value={form.message}
                        onChange={updateField}
                        maxLength={300}
                        rows={3}
                    />
                </label>

                <button
                    type="submit"
                    className="royal-button"
                    disabled={loading}
                >
                    <Send size={16} />
                    {loading
                        ? isHindi ? "जमा हो रहा है..." : "Submitting..."
                        : isHindi ? "RSVP जमा करें" : "Submit RSVP"}
                </button>

                {notice && (
                    <p
                        className={`form-notice ${success ? "success-notice" : ""}`}
                        role="status"
                    >
                        {notice}
                    </p>
                )}
            </motion.form>
        </section>
    );
}