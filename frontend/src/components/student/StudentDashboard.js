import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import MenuList from "./MenuList";
import useLiveQueue from "../../hooks/useLiveQueue";
import { useAuth } from "../../context/AuthContext";

import "../../styles/StudentDashboard.css";

const StudentDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const {
        stats,
        isLoading,
        error,
        refresh
    } = useLiveQueue({
        intervalMs: 10000
    });

    const [orderItems, setOrderItems] = useState([]);

    const waiting =
        stats?.waiting ??
        stats?.waitingCount ??
        stats?.activePendingCount ??
        0;

    const cooking =
        stats?.cooking ??
        stats?.cookingCount ??
        stats?.activePreparingCount ??
        0;

    const waitTime =
        stats?.estimatedWaitMinutes ??
        stats?.estimatedWait ??
        stats?.waitTime ??
        0;

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleAddToOrder = (item) => {
        setOrderItems((currentItems) => {
            const existingItem = currentItems.find(
                (orderItem) => orderItem._id === item._id
            );

            if (existingItem) {
                return currentItems.map((orderItem) =>
                    orderItem._id === item._id
                        ? {
                            ...orderItem,
                            quantity: orderItem.quantity + 1
                        }
                        : orderItem
                );
            }

            return [
                ...currentItems,
                {
                    ...item,
                    quantity: 1
                }
            ];
        });
    };

    const decreaseQuantity = (itemId) => {
        setOrderItems((currentItems) =>
            currentItems
                .map((item) => {
                    if (item._id !== itemId) {
                        return item;
                    }

                    return {
                        ...item,
                        quantity: item.quantity - 1
                    };
                })
                .filter((item) => item.quantity > 0)
        );
    };

    const removeFromOrder = (itemId) => {
        setOrderItems((currentItems) =>
            currentItems.filter(
                (item) => item._id !== itemId
            )
        );
    };

    const totalAmount = orderItems.reduce(
        (total, item) =>
            total +
            Number(item.price || 0) *
            item.quantity,
        0
    );

    const queueMood =
        waiting === 0 && cooking === 0
            ? "queue-card-mood--neutral"
            : waiting <= 3
                ? "queue-card-mood--good"
                : "queue-card-mood--busy";

    const queueMessage =
        waiting === 0 && cooking === 0
            ? "Quiet right now"
            : waiting <= 3
                ? "Short queue"
                : "Busy right now";

    const continueToOrder = () => {
        if (orderItems.length === 0) {
            return;
        }

        navigate("/orders", {
            state: {
                orderItems
            }
        });
    };

    return (
        <div className="student-dashboard">

            <main className="dashboard-content">

                <div className="dashboard-header">

                    <div>
                        <h1>Today's Menu</h1>

                        <p>
                            Pre-order now and walk straight to
                            pickup - no more standing in line.
                        </p>
                    </div>

                    <div className="student-welcome">
                        Hi, {user?.name || "Student"}
                    </div>

                </div>


                <div className="dashboard-grid">

                    {/* MENU */}
                    <section className="menu-section">

                        <MenuList
                            onAddToOrder={handleAddToOrder}
                        />

                    </section>


                    {/* SIDEBAR */}
                    <aside className="dashboard-sidebar">

                        {/* LIVE QUEUE */}
                        <div className="queue-card">

                            <div className="queue-card-top">
                                <span className="queue-card-live-dot"></span>
                                <span>LIVE</span>
                            </div>

                            {isLoading && (
                                <div className="queue-card-loading">
                                    Loading queue...
                                </div>
                            )}

                            {!isLoading && error && (
                                <div className="queue-card-error">

                                    <p>{error}</p>

                                    <button
                                        className="queue-retry-btn"
                                        onClick={refresh}
                                    >
                                        Retry
                                    </button>

                                </div>
                            )}

                            {!isLoading && !error && (
                                <>
                                    <div className="queue-card-wait">
                                        {waitTime}

                                        <span className="queue-card-unit">
                                            min
                                        </span>
                                    </div>

                                    <p className="queue-card-label">
                                        Estimated wait if you order now
                                    </p>

                                    <div className="queue-card-stats">

                                        <div>
                                            <strong>
                                                {waiting}
                                            </strong>

                                            <span>
                                                waiting
                                            </span>
                                        </div>

                                        <div>
                                            <strong>
                                                {cooking}
                                            </strong>

                                            <span>
                                                cooking
                                            </span>
                                        </div>

                                    </div>

                                    <p
                                        className={`queue-card-mood ${queueMood}`}
                                    >
                                        {queueMessage}
                                    </p>
                                </>
                            )}

                        </div>


                        {/* CURRENT ORDER */}
                        <div className="order-card">

                            <div className="order-card-header">

                                <h2>Your Order</h2>

                                {orderItems.length > 0 && (
                                    <span className="order-count">
                                        {orderItems.length}
                                    </span>
                                )}

                            </div>


                            {orderItems.length === 0 ? (

                                <div className="empty-order">

                                    <p>
                                        Nothing added yet.
                                    </p>

                                    <span>
                                        Tap "Add to Order" on any
                                        menu item.
                                    </span>

                                </div>

                            ) : (

                                <>
                                    <div className="order-items">

                                        {orderItems.map((item) => (

                                            <div
                                                className="order-item"
                                                key={item._id}
                                            >

                                                <div className="order-item-info">

                                                    <strong>
                                                        {item.name}
                                                    </strong>

                                                    <span>
                                                        ₹{item.price}
                                                    </span>

                                                </div>


                                                <div className="order-item-actions">

                                                    <button
                                                        onClick={() =>
                                                            decreaseQuantity(
                                                                item._id
                                                            )
                                                        }
                                                    >
                                                        −
                                                    </button>

                                                    <span>
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            handleAddToOrder(
                                                                item
                                                            )
                                                        }
                                                    >
                                                        +
                                                    </button>

                                                    <button
                                                        className="remove-item"
                                                        onClick={() =>
                                                            removeFromOrder(
                                                                item._id
                                                            )
                                                        }
                                                    >
                                                        ×
                                                    </button>

                                                </div>

                                            </div>

                                        ))}

                                    </div>


                                    <div className="order-total">

                                        <span>
                                            Total
                                        </span>

                                        <strong>
                                            ₹{totalAmount}
                                        </strong>

                                    </div>


                                    <button
                                        className="place-order-btn"
                                        onClick={continueToOrder}
                                    >
                                        Continue to Order
                                    </button>

                                </>
                            )}

                        </div>


                        {/* ACTIONS */}
                        <div className="dashboard-actions">

                            <button
                                className="dashboard-action-btn"
                                onClick={() =>
                                    navigate("/orders")
                                }
                            >
                                My Orders
                            </button>

                            <button
                                className="dashboard-action-btn logout"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>

                        </div>

                    </aside>

                </div>

            </main>

        </div>
    );
};

export default StudentDashboard;