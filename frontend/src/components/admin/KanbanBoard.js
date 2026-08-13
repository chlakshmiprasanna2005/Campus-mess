import React, { useEffect, useState, useCallback } from "react";
import api from "../../api/axios";
import OrderCard from "./OrderCard";
import "../../styles/KanbanBoard.css";

const COLUMNS = [
    {
        key: "pending",
        title: "Pending"
    },
    {
        key: "preparing",
        title: "Preparing"
    },
    {
        key: "ready",
        title: "Ready"
    },
    {
        key: "collected",
        title: "Collected"
    }
];

const KanbanBoard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOrders = useCallback(async () => {
        try {
            const { data } = await api.get("/orders", {
                params: {
                    status: "pending,preparing,ready,collected"
                }
            });

            /*
             * Backend response:
             *
             * {
             *   success: true,
             *   count: ...,
             *   orders: [...]
             * }
             */

            setOrders(
                Array.isArray(data.orders)
                    ? data.orders
                    : []
            );

            setError("");
        } catch (err) {
            console.error(
                "Failed to load orders:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Could not load orders."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();

        // Check for new orders every 10 seconds
        const intervalId = setInterval(
            fetchOrders,
            10000
        );

        return () => {
            clearInterval(intervalId);
        };
    }, [fetchOrders]);


    const handleAdvance = async (
        orderId,
        nextStatus
    ) => {

        // Optimistically update the screen
        setOrders((currentOrders) =>
            currentOrders.map((order) =>
                order._id === orderId
                    ? {
                        ...order,
                        status: nextStatus
                    }
                    : order
            )
        );

        try {

            await api.patch(
                `/orders/${orderId}/status`,
                {
                    status: nextStatus
                }
            );

            // Get the latest data from backend
            await fetchOrders();

        } catch (err) {

            console.error(
                "Failed to update order:",
                err
            );

            // Restore correct server data
            await fetchOrders();

            alert(
                err.response?.data?.message ||
                "Could not update order status."
            );
        }
    };


    const handleCancel = async (orderId) => {

        const confirmed = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmed) {
            return;
        }

        try {

            await api.patch(
                `/orders/${orderId}/status`,
                {
                    status: "cancelled"
                }
            );

            await fetchOrders();

        } catch (err) {

            console.error(
                "Failed to cancel order:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Could not cancel order."
            );
        }
    };


    if (loading) {
        return (
            <div className="kanban-loading">
                Loading kitchen orders...
            </div>
        );
    }


    if (error) {
        return (
            <div className="kanban-error">
                <p>{error}</p>

                <button onClick={fetchOrders}>
                    Retry
                </button>
            </div>
        );
    }


    return (
        <div className="kanban-board">

            {COLUMNS.map((column) => {

                const columnOrders = orders
                    .filter(
                        (order) =>
                            order.status === column.key
                    )
                    .slice()
                    .sort(
                        (a, b) =>
                            new Date(a.placedAt) -
                            new Date(b.placedAt)
                    );

                return (
                    <div
                        key={column.key}
                        className="kanban-column"
                    >

                        <div className="kanban-column-header">

                            <span>
                                {column.title}
                            </span>

                            <span className="kanban-count">
                                {columnOrders.length}
                            </span>

                        </div>


                        <div className="kanban-column-body">

                            {columnOrders.length === 0 && (
                                <p className="kanban-empty">
                                    No orders
                                </p>
                            )}


                            {columnOrders.map(
                                (order) => (
                                    <OrderCard
                                        key={order._id}
                                        order={order}
                                        onAdvance={
                                            handleAdvance
                                        }
                                        onCancel={
                                            handleCancel
                                        }
                                    />
                                )
                            )}

                        </div>

                    </div>
                );
            })}

        </div>
    );
};

export default KanbanBoard;