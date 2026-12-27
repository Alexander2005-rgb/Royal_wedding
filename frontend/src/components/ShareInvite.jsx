import { Share2 } from "lucide-react";

export default function ShareInvite({ language }) {
    const handleShare = async () => {
        const title = "Wedding Invitation";
        const text =
            language === "hi"
                ? "हमारे शुभ विवाह समारोह में सादर आमंत्रित हैं।"
                : "You are warmly invited to celebrate our wedding.";

        const url = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Sharing failed:", error);
                }
            }
            return;
        }

        const whatsappUrl =
            `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;

        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    };

    return (
        <button
            type="button"
            className="share-invite-button"
            onClick={handleShare}
        >
            <Share2 size={18} />
            {language === "hi" ? "निमंत्रण साझा करें" : "Share Invitation"}
        </button>
    );
}