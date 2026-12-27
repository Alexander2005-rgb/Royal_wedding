
import { motion } from "framer-motion";

const petals = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${(i * 37) % 100}%`,
    delay: (i % 6) * 1.2,
    duration: 8 + (i % 5) * 2,
}));

export default function FloatingPetals() {
    return (
        <div className="petals-container" aria-hidden="true">
            {petals.map((petal) => (
                <motion.span
                    key={petal.id}
                    className="petal"
                    initial={{ y: "-10vh", opacity: 0, rotate: 0 }}
                    animate={{
                        y: "110vh",
                        opacity: [0, 0.9, 0.8, 0],
                        rotate: 360,
                        x: [0, 30, -20, 10],
                    }}
                    transition={{
                        duration: petal.duration,
                        delay: petal.delay,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    style={{ left: petal.left }}
                >
                    {petal.id % 2 === 0 ? "✿" : "❀"}
                </motion.span>
            ))}
        </div>
    );
}
