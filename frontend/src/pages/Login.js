import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

const Login = () => {

    const { login, loading, error } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const userData = await login(
                form.email,
                form.password
            );

            console.log("Logged in user:", userData);

            if (userData.role === "admin") {
                navigate("/admin");
            } else if (userData.role === "student") {
                navigate("/student");
            }

        } catch (err) {

            console.log("Login failed:", err.message);

        }
    };

    return (
        <div className="auth-wrapper">

            <form
                className="auth-card"
                onSubmit={handleSubmit}
            >

                <h1>Welcome back</h1>

                <p className="auth-subtitle">
                    Skip the line. Order ahead. Grab it when it's ready.
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <label htmlFor="email">
                    Email
                </label>

                <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="password">
                    Password
                </label>

                <input
                    id="password"
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Login"}
                </button>

                <p className="auth-footer">
                    New here?{" "}
                    <Link to="/register">
                        Create an account
                    </Link>
                </p>

                <div className="auth-demo-hint">
                    Demo:{" "}
                    <code>student@mess.edu / student123</code>
                    {" "}or{" "}
                    <code>admin@mess.edu / admin123</code>
                </div>

            </form>

        </div>
    );
};

export default Login;