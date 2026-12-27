const express = require("express");
const { body, validationResult } = require("express-validator");
const RSVP = require("../models/RSVP");

const router = express.Router();

router.post(
    "/",
    [
        body("name").trim().isLength({ min: 1, max: 60 }),
        body("phone").matches(/^[0-9]{10}$/),
        body("attendance").isIn(["attending", "not-attending"]),
        body("guests").isInt({ min: 1, max: 20 }),
        body("event").optional().trim().isLength({ max: 100 }),
        body("message").optional().trim().isLength({ max: 300 }),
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
            const rsvp = await RSVP.create({
                name: req.body.name,
                phone: req.body.phone,
                attendance: req.body.attendance,
                guests: Number(req.body.guests),
                event: req.body.event || "Wedding Ceremony",
                message: req.body.message || "",
            });

            res.status(201).json({
                success: true,
                message: "Your RSVP has been received!",
                rsvpId: rsvp._id,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Could not submit RSVP",
            });
        }
    }
);

module.exports = router;