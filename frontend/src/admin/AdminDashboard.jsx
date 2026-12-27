import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Users,
    MessageCircle,
    CalendarCheck,
    UserCheck,
    UserX,
    Check,
    Trash2,
    Download,
    LogOut,
    RefreshCw,
    Search,
    LayoutDashboard,
    Camera,
    UploadCloud,
    Sparkles,
    Heart,
    ExternalLink,
    Plus,
    Save,
} from "lucide-react";

import adminApi from "../services/adminApi";
import "./admin.css";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

const FUNCTION_OPTIONS = [
    "Tilak Ceremony",
    "Matimangar",
    "Mandap Ceremony",
    "Haldi & Mehendi",
    "Baraat",
    "Wedding Ceremony",
    "Engagement",
    "Reception",
    "Other",
];

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const raw = sessionStorage.getItem("adminUser");
            return raw ? JSON.parse(raw) : { role: "admin", displayName: "Couple" };
        } catch {
            return { role: "admin", displayName: "Couple" };
        }
    });

    const [stats, setStats] = useState({
        totalWishes: 0,
        pendingWishes: 0,
        totalRSVPs: 0,
        attending: 0,
        notAttending: 0,
        expectedGuests: 0,
        totalPhotos: 0,
    });

    const [wishes, setWishes] = useState([]);
    const [rsvps, setRsvps] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [weddingContent, setWeddingContent] = useState(null);

    const [activeTab, setActiveTab] = useState("photos");
    const [search, setSearch] = useState("");
    const [attendanceFilter, setAttendanceFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Photo upload state
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [photoFunction, setPhotoFunction] = useState("Haldi & Mehendi");
    const [photoTitle, setPhotoTitle] = useState("");
    const [photoCaption, setPhotoCaption] = useState("");
    const [uploading, setUploading] = useState(false);

    // CMS saving state
    const [savingCms, setSavingCms] = useState(false);

    const logout = () => {
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminUser");
        navigate("/admin/login", { replace: true });
    };

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [dashboardRes, wishesRes, rsvpRes, photosRes, weddingRes] =
                await Promise.all([
                    adminApi.get("/dashboard"),
                    adminApi.get("/wishes"),
                    adminApi.get("/rsvps"),
                    adminApi.get("/photos"),
                    adminApi.get("/wedding"),
                ]);

            if (dashboardRes.data.user) {
                setCurrentUser(dashboardRes.data.user);
                sessionStorage.setItem("adminUser", JSON.stringify(dashboardRes.data.user));
            }
            setStats(dashboardRes.data.stats);
            setWishes(wishesRes.data.wishes || []);
            setRsvps(rsvpRes.data.rsvps || []);
            setPhotos(photosRes.data.photos || []);
            setWeddingContent(weddingRes.data.content || null);
        } catch (err) {
            if (err.response?.status === 401) {
                logout();
                return;
            }
            setError("Unable to load dashboard information. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    // Clean up preview URLs on unmount or change
    useEffect(() => {
        return () => {
            previews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [previews]);

    const handleFileChange = (event) => {
        const files = Array.from(event.target.files || []);
        previews.forEach((url) => URL.revokeObjectURL(url));
        setSelectedFiles(files);
        setPreviews(files.map((file) => URL.createObjectURL(file)));
        setSuccessMsg("");
        setError("");
    };

    const handlePhotoUpload = async (event) => {
        event.preventDefault();
        if (selectedFiles.length === 0) {
            setError("Please select at least one photo to upload.");
            return;
        }

        setUploading(true);
        setError("");
        setSuccessMsg("");

        try {
            const formData = new FormData();
            selectedFiles.forEach((file) => formData.append("photos", file));
            formData.append("functionName", photoFunction);
            formData.append("title", photoTitle);
            formData.append("caption", photoCaption);

            const res = await adminApi.post("/photos", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setSuccessMsg(res.data.message || "Photos uploaded successfully!");
            setSelectedFiles([]);
            setPreviews([]);
            setPhotoTitle("");
            setPhotoCaption("");
            await loadDashboard();
        } catch (err) {
            setError(err.response?.data?.message || "Could not upload photos.");
        } finally {
            setUploading(false);
        }
    };

    const handleDeletePhoto = async (id) => {
        if (!window.confirm("Delete this function photo?")) return;
        try {
            await adminApi.delete(`/photos/${id}`);
            setSuccessMsg("Photo deleted.");
            await loadDashboard();
        } catch {
            setError("Could not delete photo.");
        }
    };

    const handleSaveWeddingContent = async (event) => {
        event.preventDefault();
        if (!weddingContent) return;

        setSavingCms(true);
        setError("");
        setSuccessMsg("");

        try {
            const res = await adminApi.put("/wedding", weddingContent);
            setWeddingContent(res.data.content);
            setSuccessMsg("Wedding invitation content updated live!");
        } catch {
            setError("Could not save wedding content.");
        } finally {
            setSavingCms(false);
        }
    };

    const handleEventChange = (index, field, value) => {
        setWeddingContent((prev) => {
            const updatedEvents = [...(prev.events || [])];
            updatedEvents[index] = { ...updatedEvents[index], [field]: value };
            return { ...prev, events: updatedEvents };
        });
    };

    const handleAddEvent = () => {
        setWeddingContent((prev) => ({
            ...prev,
            events: [
                ...(prev.events || []),
                {
                    id: Date.now(),
                    date: "2027-02-17",
                    name: "नया कार्यक्रम",
                    english: "New Function",
                    description: "समारोह विवरण",
                    englishDescription: "Celebration details",
                    icon: "✨",
                },
            ],
        }));
    };

    const handleRemoveEvent = (index) => {
        setWeddingContent((prev) => ({
            ...prev,
            events: prev.events.filter((_, i) => i !== index),
        }));
    };

    const updateWish = async (id, approved) => {
        try {
            await adminApi.patch(`/wishes/${id}/status`, { approved });
            await loadDashboard();
        } catch {
            setError("Could not update this guest wish.");
        }
    };

    const deleteWish = async (id) => {
        if (!window.confirm("Are you sure you want to delete this guest wish?")) return;
        try {
            await adminApi.delete(`/wishes/${id}`);
            await loadDashboard();
        } catch {
            setError("Could not delete this guest wish.");
        }
    };

    const filteredRSVPs = useMemo(() => {
        return rsvps.filter((item) => {
            const searchText = search.toLowerCase();
            const matchesSearch =
                item.name.toLowerCase().includes(searchText) ||
                item.phone.includes(searchText);
            const matchesAttendance =
                attendanceFilter === "all" || item.attendance === attendanceFilter;
            return matchesSearch && matchesAttendance;
        });
    }, [rsvps, search, attendanceFilter]);

    const exportCSV = () => {
        const headers = ["Name", "Phone", "Attendance", "Guests", "Event", "Message", "Submitted At"];
        const escapeCSV = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
        const rows = filteredRSVPs.map((item) => [
            item.name,
            item.phone,
            item.attendance,
            item.guests,
            item.event,
            item.message,
            new Date(item.createdAt).toLocaleString(),
        ]);
        const csv = [headers.map(escapeCSV).join(","), ...rows.map((r) => r.map(escapeCSV).join(","))].join("\r\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "wedding-rsvp-records.csv";
        link.click();
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <RefreshCw className="spin" />
                Loading wedding studio...
            </div>
        );
    }

    const roleEmoji = currentUser.role === "bride" ? "👰" : currentUser.role === "groom" ? "🤵" : "✦";

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <span>{roleEmoji}</span>
                    <div>
                        <strong>Royal Wedding CMS</strong>
                        <small>{currentUser.displayName}</small>
                    </div>
                </div>

                <nav className="admin-nav">
                    <button
                        className={activeTab === "photos" ? "active" : ""}
                        onClick={() => setActiveTab("photos")}
                    >
                        <Camera size={18} />
                        Function Photos
                    </button>

                    <button
                        className={activeTab === "cms" ? "active" : ""}
                        onClick={() => setActiveTab("cms")}
                    >
                        <Sparkles size={18} />
                        Wedding Content
                    </button>

                    <button
                        className={activeTab === "overview" ? "active" : ""}
                        onClick={() => setActiveTab("overview")}
                    >
                        <LayoutDashboard size={18} />
                        Overview
                    </button>

                    <button
                        className={activeTab === "wishes" ? "active" : ""}
                        onClick={() => setActiveTab("wishes")}
                    >
                        <MessageCircle size={18} />
                        Guest Wishes
                    </button>

                    <button
                        className={activeTab === "rsvps" ? "active" : ""}
                        onClick={() => setActiveTab("rsvps")}
                    >
                        <CalendarCheck size={18} />
                        RSVPs
                    </button>
                </nav>

                <div className="admin-sidebar-footer">
                    <Link to="/" className="admin-view-site">
                        <ExternalLink size={16} />
                        View Live Site
                    </Link>

                    <button className="admin-logout" onClick={logout}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <p>LOGGED IN AS {currentUser.displayName?.toUpperCase()}</p>
                        <h1>
                            {activeTab === "photos"
                                ? "Function Photo Gallery"
                                : activeTab === "cms"
                                    ? "Edit Wedding Content"
                                    : activeTab === "overview"
                                        ? "Dashboard Overview"
                                        : activeTab === "wishes"
                                            ? "Guest Wishes"
                                            : "RSVP Management"}
                        </h1>
                    </div>

                    <button
                        className="admin-refresh"
                        onClick={loadDashboard}
                        title="Refresh dashboard"
                    >
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                </header>

                {error && <div className="admin-error-banner">{error}</div>}
                {successMsg && <div className="admin-success-banner">{successMsg}</div>}

                {/* TAB 1: FUNCTION PHOTO UPLOAD & MANAGEMENT */}
                {activeTab === "photos" && (
                    <section>
                        <div className="admin-panel">
                            <div className="admin-panel-heading">
                                <div>
                                    <h2>Upload Function Photos</h2>
                                    <p>
                                        Share Haldi, Mehendi, Tilak, Baraat &amp; Wedding memories as{" "}
                                        <strong>{currentUser.displayName}</strong>.
                                    </p>
                                </div>
                                <span>{photos.length} uploaded</span>
                            </div>

                            <form className="photo-upload-form" onSubmit={handlePhotoUpload}>
                                <div className="cms-grid-2">
                                    <div>
                                        <label htmlFor="photo-function">Wedding Function</label>
                                        <select
                                            id="photo-function"
                                            value={photoFunction}
                                            onChange={(e) => setPhotoFunction(e.target.value)}
                                        >
                                            {FUNCTION_OPTIONS.map((fn) => (
                                                <option key={fn} value={fn}>
                                                    {fn}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="photo-title">Photo Title (optional)</label>
                                        <input
                                            id="photo-title"
                                            type="text"
                                            value={photoTitle}
                                            onChange={(e) => setPhotoTitle(e.target.value)}
                                            placeholder="e.g. Haldi Celebration"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="photo-caption">Caption / Memory Note (optional)</label>
                                    <input
                                        id="photo-caption"
                                        type="text"
                                        value={photoCaption}
                                        onChange={(e) => setPhotoCaption(e.target.value)}
                                        placeholder="Write a sweet memory about this moment..."
                                    />
                                </div>

                                <label className="upload-dropzone" htmlFor="photo-files">
                                    <UploadCloud size={30} />
                                    <strong>
                                        {selectedFiles.length > 0
                                            ? `${selectedFiles.length} photo(s) selected`
                                            : "Click to choose function photos (up to 10 at once)"}
                                    </strong>
                                    <small>JPG, PNG, WEBP up to 10MB each</small>
                                    <input
                                        id="photo-files"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleFileChange}
                                        hidden
                                    />
                                </label>

                                {previews.length > 0 && (
                                    <div className="upload-preview-grid">
                                        {previews.map((src, i) => (
                                            <img key={i} src={src} alt={`Preview ${i + 1}`} />
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="cms-primary-btn"
                                    disabled={uploading || selectedFiles.length === 0}
                                >
                                    <UploadCloud size={18} />
                                    {uploading ? "Uploading..." : "Upload Function Photos"}
                                </button>
                            </form>
                        </div>

                        <div className="admin-panel" style={{ marginTop: 20 }}>
                            <h2>Uploaded Function Photos ({photos.length})</h2>
                            {photos.length === 0 ? (
                                <p>No function photos uploaded yet. Upload your first memory above!</p>
                            ) : (
                                <div className="cms-photo-grid">
                                    {photos.map((photo) => (
                                        <article className="cms-photo-card" key={photo._id}>
                                            <img
                                                src={`${API_ORIGIN}${photo.imageUrl}`}
                                                alt={photo.title || photo.functionName}
                                                loading="lazy"
                                            />
                                            <div className="cms-photo-meta">
                                                <div className="cms-photo-badges">
                                                    <span className="fn-badge">{photo.functionName}</span>
                                                    <span className={`uploader-badge ${photo.uploadedBy}`}>
                                                        {photo.uploadedBy === "bride" ? "👰" : photo.uploadedBy === "groom" ? "🤵" : "✦"}{" "}
                                                        {photo.uploadedByName}
                                                    </span>
                                                </div>
                                                {photo.title && <h3>{photo.title}</h3>}
                                                {photo.caption && <p>{photo.caption}</p>}
                                                <div className="cms-photo-actions">
                                                    <span className="likes-pill">
                                                        <Heart size={14} fill="currentColor" /> {photo.likes || 0}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="delete-button"
                                                        onClick={() => handleDeletePhoto(photo._id)}
                                                    >
                                                        <Trash2 size={14} /> Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* TAB 2: DYNAMIC WEDDING CONTENT CMS */}
                {activeTab === "cms" && weddingContent && (
                    <section className="admin-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>Dynamic Wedding Invitation Content</h2>
                                <p>Changes made here appear live on the welcome &amp; invitation page.</p>
                            </div>
                        </div>

                        <form className="cms-content-form" onSubmit={handleSaveWeddingContent}>
                            <div className="cms-grid-2">
                                <div>
                                    <label>Bride Name (वधू का नाम)</label>
                                    <input
                                        type="text"
                                        value={weddingContent.bride || ""}
                                        onChange={(e) =>
                                            setWeddingContent({ ...weddingContent, bride: e.target.value })
                                        }
                                    />
                                </div>
                                <div>
                                    <label>Groom Name (वर का नाम)</label>
                                    <input
                                        type="text"
                                        value={weddingContent.groom || ""}
                                        onChange={(e) =>
                                            setWeddingContent({ ...weddingContent, groom: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="cms-grid-2">
                                <div>
                                    <label>Wedding Year</label>
                                    <input
                                        type="number"
                                        value={weddingContent.year || 2027}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                year: Number(e.target.value),
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label>Countdown Target Date (ISO)</label>
                                    <input
                                        type="text"
                                        value={weddingContent.weddingDate || ""}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                weddingDate: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="cms-grid-2">
                                <div>
                                    <label>Venue (Hindi)</label>
                                    <input
                                        type="text"
                                        value={weddingContent.venue?.hindi || ""}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                venue: { ...weddingContent.venue, hindi: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label>Venue (English)</label>
                                    <input
                                        type="text"
                                        value={weddingContent.venue?.english || ""}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                venue: { ...weddingContent.venue, english: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="cms-grid-2">
                                <div>
                                    <label>Welcome Message (Hindi)</label>
                                    <textarea
                                        rows={2}
                                        value={weddingContent.messageHi || ""}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                messageHi: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label>Welcome Message (English)</label>
                                    <textarea
                                        rows={2}
                                        value={weddingContent.messageEn || ""}
                                        onChange={(e) =>
                                            setWeddingContent({
                                                ...weddingContent,
                                                messageEn: e.target.value,
                                            })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="cms-events-header">
                                <h3>Wedding Functions / Events</h3>
                                <button type="button" className="approve-button" onClick={handleAddEvent}>
                                    <Plus size={16} /> Add Function
                                </button>
                            </div>

                            <div className="cms-events-list">
                                {(weddingContent.events || []).map((ev, index) => (
                                    <div className="cms-event-row" key={ev.id || index}>
                                        <input
                                            type="text"
                                            value={ev.icon || ""}
                                            onChange={(e) => handleEventChange(index, "icon", e.target.value)}
                                            placeholder="Icon"
                                            className="icon-input"
                                        />
                                        <input
                                            type="date"
                                            value={ev.date || ""}
                                            onChange={(e) => handleEventChange(index, "date", e.target.value)}
                                        />
                                        <input
                                            type="text"
                                            value={ev.name || ""}
                                            onChange={(e) => handleEventChange(index, "name", e.target.value)}
                                            placeholder="Hindi Name"
                                        />
                                        <input
                                            type="text"
                                            value={ev.english || ""}
                                            onChange={(e) => handleEventChange(index, "english", e.target.value)}
                                            placeholder="English Name"
                                        />
                                        <button
                                            type="button"
                                            className="delete-button"
                                            onClick={() => handleRemoveEvent(index)}
                                            title="Remove function"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button type="submit" className="cms-primary-btn" disabled={savingCms}>
                                <Save size={18} />
                                {savingCms ? "Saving..." : "Save & Publish Changes"}
                            </button>
                        </form>
                    </section>
                )}

                {/* TAB 3: OVERVIEW */}
                {activeTab === "overview" && (
                    <section>
                        <div className="admin-stats-grid">
                            <StatCard title="Function Photos" value={stats.totalPhotos || photos.length} icon={<Camera />} />
                            <StatCard title="Total RSVPs" value={stats.totalRSVPs} icon={<CalendarCheck />} />
                            <StatCard title="Attending" value={stats.attending} icon={<UserCheck />} />
                            <StatCard title="Not Attending" value={stats.notAttending} icon={<UserX />} />
                            <StatCard title="Expected Guests" value={stats.expectedGuests} icon={<Users />} />
                            <StatCard title="Pending Wishes" value={stats.pendingWishes} icon={<MessageCircle />} />
                        </div>

                        <div className="admin-panel">
                            <h2>Recent RSVP Submissions</h2>
                            {rsvps.slice(0, 5).length === 0 ? (
                                <p>No RSVP submissions yet.</p>
                            ) : (
                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Phone</th>
                                                <th>Attendance</th>
                                                <th>Guests</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rsvps.slice(0, 5).map((item) => (
                                                <tr key={item._id}>
                                                    <td>{item.name}</td>
                                                    <td>{item.phone}</td>
                                                    <td><AttendanceBadge value={item.attendance} /></td>
                                                    <td>{item.guests}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* TAB 4: WISHES */}
                {activeTab === "wishes" && (
                    <section className="admin-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>Manage Guest Wishes</h2>
                                <p>Approve messages before showing them publicly.</p>
                            </div>
                            <span>{wishes.length} total</span>
                        </div>

                        {wishes.length === 0 ? (
                            <p>No guest wishes submitted yet.</p>
                        ) : (
                            <div className="admin-wishes-list">
                                {wishes.map((wish) => (
                                    <article className="admin-wish-card" key={wish._id}>
                                        <div>
                                            <h3>{wish.name}</h3>
                                            <p>{wish.message}</p>
                                            <small>{new Date(wish.createdAt).toLocaleString()}</small>
                                            <p>
                                                <span className={wish.approved ? "status-approved" : "status-pending"}>
                                                    {wish.approved ? "Approved" : "Pending"}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="admin-actions">
                                            <button
                                                className="approve-button"
                                                onClick={() => updateWish(wish._id, !wish.approved)}
                                            >
                                                <Check size={16} />
                                                {wish.approved ? "Unpublish" : "Approve"}
                                            </button>

                                            <button
                                                className="delete-button"
                                                onClick={() => deleteWish(wish._id)}
                                            >
                                                <Trash2 size={16} />
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 5: RSVPS */}
                {activeTab === "rsvps" && (
                    <section className="admin-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>Wedding RSVP Records</h2>
                                <p>Search guests and filter their attendance.</p>
                            </div>

                            <button className="export-button" onClick={exportCSV}>
                                <Download size={17} />
                                Export CSV
                            </button>
                        </div>

                        <div className="admin-filters">
                            <div className="admin-search">
                                <Search size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search name or phone..."
                                />
                            </div>

                            <select
                                value={attendanceFilter}
                                onChange={(e) => setAttendanceFilter(e.target.value)}
                            >
                                <option value="all">All responses</option>
                                <option value="attending">Attending</option>
                                <option value="not-attending">Not attending</option>
                            </select>
                        </div>

                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Phone</th>
                                        <th>Attendance</th>
                                        <th>Guests</th>
                                        <th>Event</th>
                                        <th>Message</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRSVPs.map((item) => (
                                        <tr key={item._id}>
                                            <td>{item.name}</td>
                                            <td>{item.phone}</td>
                                            <td><AttendanceBadge value={item.attendance} /></td>
                                            <td>{item.guests}</td>
                                            <td>{item.event}</td>
                                            <td>{item.message || "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredRSVPs.length === 0 && (
                                <p className="admin-empty">No matching RSVP records.</p>
                            )}
                        </div>

                        <p className="admin-record-count">
                            Showing {filteredRSVPs.length} of {rsvps.length} records
                        </p>
                    </section>
                )}
            </main>
        </div>
    );
}

function StatCard({ title, value, icon }) {
    return (
        <article className="admin-stat-card">
            <div className="admin-stat-icon">{icon}</div>
            <p>{title}</p>
            <strong>{value}</strong>
        </article>
    );
}

function AttendanceBadge({ value }) {
    return (
        <span className={value === "attending" ? "attendance-yes" : "attendance-no"}>
            {value === "attending" ? "Attending" : "Not attending"}
        </span>
    );
}
