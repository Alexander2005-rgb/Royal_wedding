
import { useEffect, useState } from "react";

export default function useCountdown(targetDate) {
    const calculateTime = () => {
        const difference = new Date(targetDate).getTime() - Date.now();

        if (difference <= 0) {
            return {
                days: 0,
                hours: 0,
                minutes: 0,
                seconds: 0,
                completed: true,
            };
        }

        return {
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / (1000 * 60)) % 60),
            seconds: Math.floor((difference / 1000) % 60),
            completed: false,
        };
    };

    const [time, setTime] = useState(calculateTime);

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(calculateTime());
        }, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    return time;
}
