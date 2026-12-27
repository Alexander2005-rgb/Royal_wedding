const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Wish = require("../models/Wish");
const RSVP = require("../models/RSVP");
const Photo = require("../models/Photo");
const adminAuth = require("../middleware/adminAuth");
const { getOrSeedWeddingContent } = require("../config/defaultWeddingData");

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
        const safeExt = path.extname(file.originalname).toLowerCase() || ".jpg";
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        cb(null, `wedding-${unique}${safeExt}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    },
});

async function verifyPassword(plain, stored) {
    if (!stored) return false;
    if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
        return bcrypt.compare(plain, stored);
    }
    return plain === stored;
}

function getCoupleAccounts() {
    return [
        {
            role: "bride",
            email: (process.env.BRIDE_EMAIL || "bride@wedding.com").toLowerCase(),
            username: "bride",
            password: process.env.BRIDE_PASSWORD || "bride@2027",
            displayName: process.env.BRIDE_DISPLAY_NAME || "संगीता (Bride)",
        },
        {
            role: "groom",
            email: (process.env.GROOM_EMAIL || "groom@wedding.com").toLowerCase(),
            username: "groom",
            password: process.env.GROOM_PASSWORD || "groom@2027",
            displayName: process.env.GROOM_DISPLAY_NAME || "रजनीश (Groom)",
        },
    ];
}

// Couple (Bride / Groom) & Admin login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const identifier = (email || "").trim().toLowerCase();

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/username and password are required",
            });
        }

        let matchedUser = null;

        // Check Bride and Groom accounts first
        const coupleAccounts = getCoupleAccounts();
        for (const account of coupleAccounts) {
            if (identifier === account.email || identifier === account.username) {
                const valid = await verifyPassword(password, account.password);
                if (valid) {
                    matchedUser = {
                        role: account.role,
                        displayName: account.displayName,
                        email: account.email,
                    };
                }
                break;
            }
        }

        // Fallback to legacy ADMIN_EMAIL / ADMIN_PASSWORD_HASH
        if (!matchedUser && process.env.ADMIN_EMAIL && identifier === process.env.ADMIN_EMAIL.toLowerCase()) {
            const validAdmin = await verifyPassword(password, process.env.ADMIN_PASSWORD_HASH);
            if (validAdmin) {
                matchedUser = {
                    role: "admin",
                    displayName: "Wedding Admin",
                    email: process.env.ADMIN_EMAIL,
                };
            }
        }

        if (!matchedUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        const token = jwt.sign(
            matchedUser,
            process.env.JWT_SECRET || "royal_wedding_secret_fallback",
            { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
        );

        res.json({
            success: true,
            token,
            user: matchedUser,
            message: `Welcome, ${matchedUser.displayName}!`,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
});

// Current authenticated user
router.get("/me", adminAuth, (req, res) => {
    res.json({
        success: true,
        user: {
            role: req.admin.role,
            displayName: req.admin.displayName || req.admin.role,
            email: req.admin.email || "",
        },
    });
});

// Dashboard summary
router.get("/dashboard", adminAuth, async (req, res) => {
    try {
        const [totalWishes, pendingWishes, totalRSVPs, attending, notAttending, totalPhotos] =
            await Promise.all([
                Wish.countDocuments(),
                Wish.countDocuments({ approved: false }),
                RSVP.countDocuments(),
                RSVP.countDocuments({ attendance: "attending" }),
                RSVP.countDocuments({ attendance: "not-attending" }),
                Photo.countDocuments(),
            ]);

        const guestCount = await RSVP.aggregate([
            { $match: { attendance: "attending" } },
            { $group: { _id: null, total: { $sum: "$guests" } } },
        ]);

        res.json({
            success: true,
            user: {
                role: req.admin.role,
                displayName: req.admin.displayName || req.admin.role,
                email: req.admin.email || "",
            },
            stats: {
                totalWishes,
                pendingWishes,
                totalRSVPs,
                attending,
                notAttending,
                expectedGuests: guestCount[0]?.total || 0,
                totalPhotos,
            },
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Could not load dashboard",
        });
    }
});

// --- CMS: Wedding Content ---
router.get("/wedding", adminAuth, async (_req, res) => {
    try {
        const content = await getOrSeedWeddingContent();
        res.json({ success: true, content });
    } catch {
        res.status(500).json({
            success: false,
            message: "Could not load wedding content",
        });
    }
});

router.put("/wedding", adminAuth, async (req, res) => {
    try {
        const content = await getOrSeedWeddingContent();
        const allowedFields = [
            "bride",
            "groom",
            "year",
            "tilakDate",
            "tilakVenue",
            "weddingDate",
            "venue",
            "subtitleHi",
            "subtitleEn",
            "messageHi",
            "messageEn",
            "events",
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                content[field] = req.body[field];
            }
        }
        content.updatedBy = req.admin.displayName || req.admin.role;
        await content.save();

        res.json({
            success: true,
            message: "Wedding content updated successfully",
            content,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not update wedding content",
        });
    }
});

// --- CMS: Function Photos ---
router.get("/photos", adminAuth, async (_req, res) => {
    try {
        const photos = await Photo.find().sort({ createdAt: -1 });
        res.json({ success: true, photos });
    } catch {
        res.status(500).json({
            success: false,
            message: "Could not load photos",
        });
    }
});

router.post("/photos", adminAuth, upload.array("photos", 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one photo to upload",
            });
        }

        const { title = "", caption = "", functionName = "Wedding" } = req.body;
        const uploadedBy = req.admin.role;
        const uploadedByName = req.admin.displayName || req.admin.role;

        const createdPhotos = await Photo.insertMany(
            req.files.map((file) => ({
                title: title.trim() || functionName,
                caption: caption.trim(),
                functionName: functionName.trim() || "Wedding",
                imageUrl: `/uploads/${file.filename}`,
                filename: file.filename,
                uploadedBy,
                uploadedByName,
            }))
        );

        res.status(201).json({
            success: true,
            message: `${createdPhotos.length} photo(s) uploaded!`,
            photos: createdPhotos,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Could not upload photos",
        });
    }
});

router.delete("/photos/:id", adminAuth, async (req, res) => {
    try {
        const photo = await Photo.findByIdAndDelete(req.params.id);
        if (!photo) {
            return res.status(404).json({
                success: false,
                message: "Photo not found",
            });
        }

        const filePath = path.join(uploadsDir, photo.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        res.json({ success: true, message: "Photo deleted" });
    } catch {
        res.status(500).json({
            success: false,
            message: "Could not delete photo",
        });
    }
});

// View all wishes
router.get("/wishes", adminAuth, async (req, res) => {
    const wishes = await Wish.find().sort({ createdAt: -1 });
    res.json({ success: true, wishes });
});

// Approve a wish
router.patch("/wishes/:id/approve", adminAuth, async (req, res) => {
    const wish = await Wish.findByIdAndUpdate(
        req.params.id,
        { approved: true },
        { new: true }
    );

    if (!wish) {
        return res.status(404).json({
            success: false,
            message: "Wish not found",
        });
    }

    res.json({ success: true, wish });
});

// Approve or unpublish a guest wish
router.patch("/wishes/:id/status", adminAuth, async (req, res) => {
    try {
        const { approved } = req.body;

        if (typeof approved !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "A valid approval status is required",
            });
        }

        const wish = await Wish.findByIdAndUpdate(
            req.params.id,
            { approved },
            { new: true, runValidators: true }
        );

        if (!wish) {
            return res.status(404).json({
                success: false,
                message: "Wish not found",
            });
        }

        res.json({
            success: true,
            message: approved ? "Wish approved" : "Wish unpublished",
            wish,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Could not update wish status",
        });
    }
});

// Delete a wish
router.delete("/wishes/:id", adminAuth, async (req, res) => {
    const wish = await Wish.findByIdAndDelete(req.params.id);

    if (!wish) {
        return res.status(404).json({
            success: false,
            message: "Wish not found",
        });
    }

    res.json({ success: true, message: "Wish deleted" });
});

// View all RSVPs
router.get("/rsvps", adminAuth, async (req, res) => {
    const rsvps = await RSVP.find().sort({ createdAt: -1 });
    res.json({ success: true, rsvps });
});

module.exports = router;
