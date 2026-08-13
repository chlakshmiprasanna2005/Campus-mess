import React, {
    createContext,
    useContext,
    useState,
    useCallback
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem("mq_user");

        try {
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const persist = (userData, token) => {

        localStorage.setItem("mq_token", token);
        localStorage.setItem(
            "mq_user",
            JSON.stringify(userData)
        );

        setUser(userData);
    };

    const login = useCallback(async (email, password) => {

        setLoading(true);
        setError("");

        try {

            const { data } = await api.post(
                "/auth/login",
                {
                    email,
                    password
                }
            );

            console.log("Login response:", data);

            const token = data.token;

            /*
             * Depending on your backend,
             * user information may be inside
             * data.user or data.profile.
             */

            const userData =
                data.user ||
                data.profile ||
                data;

            if (!token) {
                throw new Error("Token was not received from server.");
            }

            if (!userData.role) {
                throw new Error("User role was not received from server.");
            }

            persist(userData, token);

            return userData;

        } catch (err) {

            const msg =
                err.response?.data?.message ||
                err.message ||
                "Login failed";

            setError(msg);

            throw new Error(msg);

        } finally {

            setLoading(false);

        }

    }, []);

    const register = useCallback(async (payload) => {

        setLoading(true);
        setError("");

        try {

            const { data } = await api.post(
                "/auth/register",
                payload
            );

            console.log("Register response:", data);

            const token = data.token;

            const userData =
                data.user ||
                data.profile ||
                data;

            if (!token) {
                throw new Error("Token was not received from server.");
            }

            persist(userData, token);

            return userData;

        } catch (err) {

            const msg =
                err.response?.data?.message ||
                err.message ||
                "Registration failed";

            setError(msg);

            throw new Error(msg);

        } finally {

            setLoading(false);

        }

    }, []);

    const logout = useCallback(() => {

        localStorage.removeItem("mq_token");
        localStorage.removeItem("mq_user");

        setUser(null);

    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                logout,
                loading,
                error
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {

    const ctx = useContext(AuthContext);

    if (!ctx) {
        throw new Error(
            "useAuth must be used inside an AuthProvider"
        );
    }

    return ctx;
};