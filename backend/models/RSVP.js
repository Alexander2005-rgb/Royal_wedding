const mongoose = require("mongoose");

const rsvpSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            match: /^[0-9]{10}$/,
        },
        attendance: {
            type: String,
            enum: ["attending", "not-attending"],
            required: true,
        },
        guests: {
            type: Number,
            required: true,
            min: 1,
            max: 20,
        },
        event: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Wedding Ceremony",
        },
        message: {
            type: String,
            trim: true,
            maxlength: 300,
            default: "",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("RSVP", rsvpSchema);