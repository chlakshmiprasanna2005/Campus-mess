import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/axios";

const useLiveQueue = ({ intervalMs = 10000 } = {}) => {
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const intervalRef = useRef(null);

    const fetchQueue = useCallback(async () => {
        try {
            const response = await api.get("/queue/live");

            console.log("Queue API response:", response.data);

            setStats(response.data);
            setError("");
        } catch (err) {
            console.error("Failed to fetch queue:", err);

            setError(
                err.response?.data?.message ||
                "Could not refresh queue status"
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // Get the queue immediately
        fetchQueue();

        // Then refresh every 10 seconds
        intervalRef.current = setInterval(() => {
            fetchQueue();
        }, intervalMs);

        return () => {
            clearInterval(intervalRef.current);
        };
    }, [fetchQueue, intervalMs]);

    return {
        stats,
        isLoading,
        error,
        refresh: fetchQueue
    };
};

export default useLiveQueue;