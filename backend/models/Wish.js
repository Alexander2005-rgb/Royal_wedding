const mongoose = require("mongoose");

const wishSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60,
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300,
        },
        approved: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Wish", wishSchema);