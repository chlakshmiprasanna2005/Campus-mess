import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Navbar from "./components/common/Navbar";
import ProtectedRoute from "./components/common/ProtectedRoute";

import StudentDashboard from "./components/student/StudentDashboard";
import MenuList from "./components/student/MenuList";
import MyOrders from "./components/student/MyOrders";

import AdminPanel from "./components/admin/AdminPanel";
import Analytics from "./components/admin/Analytics";

import "./styles/App.css";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />

                <Routes>
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/student"
                        element={
                            <ProtectedRoute role="student">
                                <StudentDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/menu"
                        element={
                            <ProtectedRoute role="student">
                                <MenuList />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/orders"
                        element={
                            <ProtectedRoute role="student">
                                <MyOrders />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute role="admin">
                                <AdminPanel />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/analytics"
                        element={
                            <ProtectedRoute role="admin">
                                <Analytics />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;