const express = require("express");
const { body, validationResult } = require("express-validator");
const Wish = require("../models/Wish");

const router = express.Router();

// Get approved wishes
router.get("/", async (req, res) => {
    try {
        const wishes = await Wish.find({ approved: true })
            .select("name message createdAt")
            .sort({ createdAt: -1 })
            .limit(100);

        res.json({ success: true, wishes });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not load wishes",
        });
    }
});

// Submit a new wish
router.post(
    "/",
    [
        body("name").trim().isLength({ min: 1, max: 60 }),
        body("message").trim().isLength({ min: 1, max: 300 }),
    ],
    async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array(),
            });
        }

        try {
            const wish = await Wish.create({
                name: req.body.name,
                message: req.body.message,
            });

            res.status(201).json({
                success: true,
                message: "Wish submitted for approval",
                wishId: wish._id,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Could not submit wish",
            });
        }
    }
);

module.exports = router;