import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { X, ChevronLeft, ChevronRight, Heart, Camera, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

const FALLBACK_PHOTOS = [
    {
        _id: "sample-1",
        imageUrl: "/images/gallery/photo-1.jpg",
        title: "Wedding Memory 1",
        functionName: "Wedding Ceremony",
        uploadedBy: "bride",
        uploadedByName: "Bride & Groom",
        likes: 12,
        isSample: true,
    },
    {
        _id: "sample-2",
        imageUrl: "/images/gallery/photo-2.jpg",
        title: "Wedding Memory 2",
        functionName: "Haldi & Mehendi",
        uploadedBy: "groom",
        uploadedByName: "Bride & Groom",
        likes: 8,
        isSample: true,
    },
    {
        _id: "sample-3",
        imageUrl: "/images/gallery/photo-3.jpg",
        title: "Wedding Memory 3",
        functionName: "Tilak Ceremony",
        uploadedBy: "bride",
        uploadedByName: "Bride & Groom",
        likes: 15,
        isSample: true,
    },
    {
        _id: "sample-4",
        imageUrl: "/images/gallery/photo-4.jpg",
        title: "Wedding Memory 4",
        functionName: "Baraat",
        uploadedBy: "groom",
        uploadedByName: "Bride & Groom",
        likes: 10,
        isSample: true,
    },
];

export default function Gallery({ language }) {
    const [photos, setPhotos] = useState([]);
    const [activeFilter, setActiveFilter] = useState("All");
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [likedIds, setLikedIds] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        axios
            .get(`${API_BASE}/photos`)
            .then((res) => {
                if (!active) return;
                const serverPhotos = res.data?.photos || [];
                setPhotos(serverPhotos.length > 0 ? serverPhotos : FALLBACK_PHOTOS);
            })
            .catch(() => {
                if (active) setPhotos(FALLBACK_PHOTOS);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const functionFilters = useMemo(() => {
        const names = Array.from(new Set(photos.map((p) => p.functionName).filter(Boolean)));
        return ["All", ...names];
    }, [photos]);

    const filteredPhotos = useMemo(() => {
        if (activeFilter === "All") return photos;
        return photos.filter((p) => p.functionName === activeFilter);
    }, [photos, activeFilter]);

    const getImageSrc = (photo) => {
        if (photo.isSample) return photo.imageUrl;
        return `${API_ORIGIN}${photo.imageUrl}`;
    };

    const close = () => setSelectedIndex(null);

    const showNext = () => {
        setSelectedIndex((current) => (current + 1) % filteredPhotos.length);
    };

    const showPrevious = () => {
        setSelectedIndex((current) => (current - 1 + filteredPhotos.length) % filteredPhotos.length);
    };

    const handleLike = async (event, photo) => {
        event.stopPropagation();
        if (likedIds[photo._id]) return;

        setLikedIds((prev) => ({ ...prev, [photo._id]: true }));
        setPhotos((prev) =>
            prev.map((p) => (p._id === photo._id ? { ...p, likes: (p.likes || 0) + 1 } : p))
        );

        if (!photo.isSample) {
            try {
                await axios.post(`${API_BASE}/photos/${photo._id}/like`);
            } catch {
                // Optimistic UI remains
            }
        }
    };

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (selectedIndex === null) return;
            if (event.key === "Escape") close();
            if (event.key === "ArrowRight") showNext();
            if (event.key === "ArrowLeft") showPrevious();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedIndex, filteredPhotos.length]);

    const activePhoto = selectedIndex !== null ? filteredPhotos[selectedIndex] : null;

    return (
        <section className="gallery-section" id="gallery">
            <p className="section-kicker">
                {language === "hi" ? "खूबसूरत यादें" : "Beautiful Memories"}
            </p>

            <h2 className="section-heading">
                <Camera size={24} style={{ display: "inline", marginRight: 8 }} />
                {language === "hi" ? "यादों की झलक" : "Our Function Photo Gallery"}
            </h2>

            <div className="gallery-toolbar">
                <div className="gallery-filter-pills">
                    {functionFilters.map((fn) => (
                        <button
                            key={fn}
                            type="button"
                            className={`filter-pill ${activeFilter === fn ? "active" : ""}`}
                            onClick={() => {
                                setActiveFilter(fn);
                                setSelectedIndex(null);
                            }}
                        >
                            {fn === "All" ? (language === "hi" ? "सभी रस्में" : "All Functions") : fn}
                        </button>
                    ))}
                </div>

                <Link to="/admin/login" className="gallery-upload-cta">
                    <Upload size={15} />
                    {language === "hi" ? "फ़ोटो अपलोड करें" : "Couple Photo Upload"}
                </Link>
            </div>

            {loading ? (
                <p className="gallery-loading">
                    {language === "hi" ? "तस्वीरें लोड हो रही हैं..." : "Loading memories..."}
                </p>
            ) : (
                <div className="gallery-grid">
                    {filteredPhotos.map((photo, index) => (
                        <motion.div
                            className="gallery-card"
                            key={photo._id}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.35 }}
                        >
                            <button
                                type="button"
                                className="gallery-photo"
                                onClick={() => setSelectedIndex(index)}
                                aria-label={`Open ${photo.title || photo.functionName}`}
                            >
                                <img
                                    src={getImageSrc(photo)}
                                    alt={photo.title || photo.functionName}
                                    loading="lazy"
                                />
                                <span className="gallery-fn-tag">{photo.functionName}</span>
                            </button>

                            <div className="gallery-card-footer">
                                <span className="gallery-uploader">
                                    {photo.uploadedBy === "bride" ? "👰" : photo.uploadedBy === "groom" ? "🤵" : "✦"}{" "}
                                    {photo.uploadedByName || "Couple"}
                                </span>

                                <button
                                    type="button"
                                    className={`gallery-like-btn ${likedIds[photo._id] ? "liked" : ""}`}
                                    onClick={(e) => handleLike(e, photo)}
                                    aria-label="Like photo"
                                >
                                    <Heart
                                        size={15}
                                        fill={likedIds[photo._id] ? "currentColor" : "none"}
                                    />
                                    <span>{photo.likes || 0}</span>
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {activePhoto && (
                    <motion.div
                        className="gallery-lightbox"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={close}
                    >
                        <button
                            type="button"
                            className="lightbox-close"
                            onClick={close}
                            aria-label="Close image"
                        >
                            <X />
                        </button>

                        <button
                            type="button"
                            className="lightbox-arrow left"
                            onClick={(event) => {
                                event.stopPropagation();
                                showPrevious();
                            }}
                            aria-label="Previous image"
                        >
                            <ChevronLeft />
                        </button>

                        <div
                            className="lightbox-content"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <img
                                src={getImageSrc(activePhoto)}
                                alt={activePhoto.title || activePhoto.functionName}
                            />
                            <div className="lightbox-caption-bar">
                                <div>
                                    <strong>{activePhoto.title || activePhoto.functionName}</strong>
                                    {activePhoto.caption && <p>{activePhoto.caption}</p>}
                                    <small>
                                        {activePhoto.functionName} •{" "}
                                        {activePhoto.uploadedBy === "bride" ? "👰" : activePhoto.uploadedBy === "groom" ? "🤵" : "✦"}{" "}
                                        {activePhoto.uploadedByName}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className={`gallery-like-btn ${likedIds[activePhoto._id] ? "liked" : ""}`}
                                    onClick={(e) => handleLike(e, activePhoto)}
                                >
                                    <Heart
                                        size={16}
                                        fill={likedIds[activePhoto._id] ? "currentColor" : "none"}
                                    />
                                    <span>{activePhoto.likes || 0}</span>
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            className="lightbox-arrow right"
                            onClick={(event) => {
                                event.stopPropagation();
                                showNext();
                            }}
                            aria-label="Next image"
                        >
                            <ChevronRight />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
