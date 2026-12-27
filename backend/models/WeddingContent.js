const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        id: { type: Number },
        date: { type: String, required: true },
        name: { type: String, required: true },
        english: { type: String, required: true },
        description: { type: String, default: "" },
        englishDescription: { type: String, default: "" },
        icon: { type: String, default: "✨" },
    },
    { _id: false }
);

const weddingContentSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            unique: true,
            default: "main",
        },
        bride: { type: String, default: "संगीता" },
        groom: { type: String, default: "रजनीश" },
        year: { type: Number, default: 2027 },
        tilakDate: {
            type: String,
            default: "2027-02-11T12:00:00+05:30",
        },
        tilakVenue: {
            hindi: {
                type: String,
                default: "ग्राम/पोस्ट झलवार, तहसील रामपुर नैकिन, जिला सीधी (मध्य प्रदेश)",
            },
            english: {
                type: String,
                default: "Gram Post Jhalwar, Tehsil Rampur Naikin, District Sidhi, Madhya Pradesh, India",
            },
            mapUrl: {
                type: String,
                default: "https://www.google.com/maps/@24.4106311,81.5670261,129m/data=!3m1!1e3!5m1!1e4?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
            },
        },
        weddingDate: {
            type: String,
            default: "2027-02-16T00:00:00+05:30",
        },
        venue: {
            hindi: {
                type: String,
                default: "ग्राम/पोस्ट रीठी, तहसील गुढ़, जिला रीवा (मध्य प्रदेश)",
            },
            english: {
                type: String,
                default: "Rithi, Tehsil Gudh, Rewa, Madhya Pradesh, India",
            },
        },
        subtitleHi: { type: String, default: "दो दिल, एक खूबसूरत सफर" },
        subtitleEn: { type: String, default: "Two Hearts, One Beautiful Journey" },
        messageHi: {
            type: String,
            default: "हमारे इस शुभ अवसर पर सपरिवार पधारकर हमें अनुग्रहित करें।",
        },
        messageEn: {
            type: String,
            default: "We warmly invite you and your family to celebrate our special day.",
        },
        events: {
            type: [eventSchema],
            default: [],
        },
        updatedBy: { type: String, default: "system" },
    },
    { timestamps: true }
);

module.exports = mongoose.model("WeddingContent", weddingContentSchema);
