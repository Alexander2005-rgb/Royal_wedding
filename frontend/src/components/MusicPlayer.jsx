import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play } from "lucide-react";

export default function MusicPlayer({ language }) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const [error, setError] = useState("");

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    const toggleMusic = async () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
            return;
        }

        try {
            await audio.play();
            setIsPlaying(true);
            setError("");
        } catch {
            setError(
                language === "hi"
                    ? "संगीत फ़ाइल नहीं चल सकी। फ़ाइल का स्थान जाँचें।"
                    : "Music could not play. Please check the audio file."
            );
        }
    };

    return (
        <div className="music-player">
            <audio
                ref={audioRef}
                src="/music/wedding-theme.mp3"
                loop
                onEnded={() => setIsPlaying(false)}
                onPause={() => setIsPlaying(false)}
                onPlay={() => setIsPlaying(true)}
            />

            <button
                type="button"
                className="music-toggle"
                onClick={toggleMusic}
                aria-label={isPlaying ? "Pause music" : "Play music"}
            >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                <Music2 size={18} />
                <span>
                    {isPlaying
                        ? language === "hi" ? "संगीत रोकें" : "Pause Music"
                        : language === "hi" ? "संगीत चलाएँ" : "Play Music"}
                </span>
            </button>

            <label className="music-volume">
                <span>{language === "hi" ? "आवाज़" : "Volume"}</span>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(event) => setVolume(Number(event.target.value))}
                    aria-label="Music volume"
                />
            </label>

            {error && <p className="music-error">{error}</p>}
        </div>
    );
}