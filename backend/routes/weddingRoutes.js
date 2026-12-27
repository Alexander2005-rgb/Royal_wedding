const express = require("express");
const Photo = require("../models/Photo");
const { getOrSeedWeddingContent } = require("../config/defaultWeddingData");

const router = express.Router();

// Get dynamic wedding content (couple names, venue, events, messages)
router.get("/wedding", async (req, res) => {
    try {
        const content = await getOrSeedWeddingContent();
        res.json({ success: true, content });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not load wedding content",
        });
    }
});

// Get public function photos (optional ?functionName= filter)
router.get("/photos", async (req, res) => {
    try {
        const { functionName } = req.query;
        const filter =
            functionName && functionName !== "All"
                ? { functionName }
                : {};

        const photos = await Photo.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, photos });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not load function photos",
        });
    }
});

// Interactive guest heart/like on a photo
router.post("/photos/:id/like", async (req, res) => {
    try {
        const photo = await Photo.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photo not found",
            });
        }

        res.json({ success: true, photo });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not like photo",
        });
    }
});

module.exports = router;
