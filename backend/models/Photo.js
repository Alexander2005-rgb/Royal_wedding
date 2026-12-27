const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            trim: true,
            default: "",
        },
        caption: {
            type: String,
            trim: true,
            default: "",
        },
        functionName: {
            type: String,
            trim: true,
            default: "Wedding",
        },
        imageUrl: {
            type: String,
            required: true,
        },
        filename: {
            type: String,
            required: true,
        },
        uploadedBy: {
            type: String,
            enum: ["bride", "groom", "admin"],
            default: "bride",
        },
        uploadedByName: {
            type: String,
            default: "Couple",
        },
        likes: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);
