import React, {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    useLocation,
    useNavigate
} from "react-router-dom";

import api from "../../api/axios";

const MyOrders = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);

    const [checkoutItems, setCheckoutItems] = useState(
        location.state?.orderItems || []
    );

    const [loading, setLoading] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [collectingOrder, setCollectingOrder] = useState(null);

    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");


    // ------------------------------------------
    // GET STUDENT ORDERS
    // ------------------------------------------

    const fetchOrders = useCallback(async () => {
        try {
            const response = await api.get("/orders/mine");

            const orderList =
                Array.isArray(response.data.orders)
                    ? response.data.orders
                    : [];

            setOrders(orderList);
            setError("");

        } catch (err) {
            console.error(
                "Failed to fetch orders:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to load your orders."
            );
        } finally {
            setLoading(false);
        }
    }, []);


    // ------------------------------------------
    // LOAD ORDERS + AUTO REFRESH
    // ------------------------------------------

    useEffect(() => {
        fetchOrders();

        /*
         * Refresh every 5 seconds.
         *
         * This allows the student to see:
         *
         * Pending
         *    ↓
         * Preparing
         *    ↓
         * Ready
         *    ↓
         * Collected
         *
         * without refreshing the browser.
         */
        const intervalId = setInterval(
            fetchOrders,
            5000
        );

        return () => {
            clearInterval(intervalId);
        };
    }, [fetchOrders]);


    // ------------------------------------------
    // PLACE ORDER
    // ------------------------------------------

    const placeOrder = async () => {

        if (
            checkoutItems.length === 0 ||
            placingOrder
        ) {
            return;
        }

        try {
            setPlacingOrder(true);
            setError("");
            setSuccessMessage("");

            const items = checkoutItems.map(
                (item) => ({
                    menuItemId: item._id,
                    quantity: item.quantity
                })
            );

            const response = await api.post(
                "/orders",
                {
                    items,
                    notes: ""
                }
            );

            const newOrder =
                response.data.order;

            if (!newOrder) {
                throw new Error(
                    "Order was created but no order details were returned."
                );
            }

            // Show success message
            setSuccessMessage(
                "Your order is placed successfully!"
            );

            // Clear checkout
            setCheckoutItems([]);

            // Add the newly created order
            // to the beginning of the list
            setOrders((currentOrders) => [
                newOrder,
                ...currentOrders
            ]);

            /*
             * Remove the React Router state from
             * browser history so the same checkout
             * is not shown again.
             */
            window.history.replaceState(
                {},
                document.title
            );

        } catch (err) {
            console.error(
                "Failed to place order:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Could not place your order."
            );

        } finally {
            setPlacingOrder(false);
        }
    };


    // ------------------------------------------
    // STUDENT COLLECTS ORDER
    // ------------------------------------------

    const collectOrder = async (orderId) => {

        if (collectingOrder) {
            return;
        }

        try {
            setCollectingOrder(orderId);
            setError("");

            await api.patch(
                `/orders/${orderId}/collect`
            );

            /*
             * Immediately get the latest
             * order status from the server.
             */
            await fetchOrders();

        } catch (err) {
            console.error(
                "Failed to collect order:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Could not update the order."
            );

        } finally {
            setCollectingOrder(null);
        }
    };


    // ------------------------------------------
    // STATUS TEXT
    // ------------------------------------------

    const getStatusText = (status) => {

        switch (status) {

            case "pending":
                return "Order Received";

            case "preparing":
                return "Preparing";

            case "ready":
                return "Ready for Pickup";

            case "collected":
                return "Collected";

            case "cancelled":
                return "Cancelled";

            default:
                return "Unknown";
        }
    };


    // ------------------------------------------
    // STATUS MESSAGE
    // ------------------------------------------

    const getStatusMessage = (status) => {

        switch (status) {

            case "pending":
                return "Your order has been received. Please wait while the kitchen starts preparing it.";

            case "preparing":
                return "Your food is being prepared.";

            case "ready":
                return "Your order is ready, come pick it up!";

            case "collected":
                return "Order collected. Enjoy your meal!";

            case "cancelled":
                return "This order has been cancelled.";

            default:
                return "";
        }
    };


    // ------------------------------------------
    // RENDER
    // ------------------------------------------

    return (
        <div className="my-orders-page">

            <div className="my-orders-container">

                {/* HEADER */}

                <div className="orders-header">

                    <div>
                        <h1>
                            My Orders
                        </h1>

                        <p>
                            Track your food orders
                            and pickup status here.
                        </p>
                    </div>

                    <button
                        className="back-menu-btn"
                        onClick={() =>
                            navigate("/student")
                        }
                    >
                        Back to Menu
                    </button>

                </div>


                {/* -------------------------------- */}
                {/* CHECKOUT */}
                {/* -------------------------------- */}

                {checkoutItems.length > 0 && (

                    <div className="checkout-card">

                        <h2>
                            Confirm Your Order
                        </h2>


                        {checkoutItems.map(
                            (item) => (

                                <div
                                    className="checkout-item"
                                    key={item._id}
                                >

                                    <span>
                                        {item.name} ×{" "}
                                        {item.quantity}
                                    </span>

                                    <strong>
                                        ₹
                                        {Number(
                                            item.price || 0
                                        ) *
                                            item.quantity}
                                    </strong>

                                </div>
                            )
                        )}


                        <div className="checkout-total">

                            <span>
                                Total
                            </span>

                            <strong>
                                ₹
                                {checkoutItems.reduce(
                                    (
                                        total,
                                        item
                                    ) =>
                                        total +
                                        Number(
                                            item.price || 0
                                        ) *
                                            item.quantity,
                                    0
                                )}
                            </strong>

                        </div>


                        <button
                            className="confirm-order-btn"
                            onClick={placeOrder}
                            disabled={placingOrder}
                        >
                            {placingOrder
                                ? "Placing Order..."
                                : "Place Order"}
                        </button>

                    </div>
                )}


                {/* -------------------------------- */}
                {/* SUCCESS MESSAGE */}
                {/* -------------------------------- */}

                {successMessage && (

                    <div className="order-success">

                        <div className="success-icon">
                            ✓
                        </div>

                        <div>

                            <h2>
                                Your order is placed!
                            </h2>

                            <p>
                                The kitchen has
                                received your order.
                            </p>

                        </div>

                    </div>
                )}


                {/* -------------------------------- */}
                {/* ERROR MESSAGE */}
                {/* -------------------------------- */}

                {error && (

                    <div className="order-error">
                        {error}
                    </div>
                )}


                {/* -------------------------------- */}
                {/* ORDER HISTORY */}
                {/* -------------------------------- */}

                <section className="orders-section">

                    <div className="orders-section-header">

                        <h2>
                            Order History
                        </h2>

                        <span>
                            Updates automatically
                        </span>

                    </div>


                    {/* Loading */}

                    {loading && (
                        <p className="orders-loading">
                            Loading your orders...
                        </p>
                    )}


                    {/* No orders */}

                    {!loading &&
                        orders.length === 0 &&
                        checkoutItems.length === 0 && (

                            <div className="no-orders">

                                <p>
                                    You haven't placed
                                    any orders yet.
                                </p>

                                <button
                                    onClick={() =>
                                        navigate(
                                            "/student"
                                        )
                                    }
                                >
                                    Browse Menu
                                </button>

                            </div>
                        )}


                    {/* Order cards */}

                    <div className="orders-list">

                        {orders.map(
                            (order) => (

                                <div
                                    className={`student-order-card ${
                                        order.status ===
                                        "ready"
                                            ? "order-ready"
                                            : ""
                                    }`}
                                    key={order._id}
                                >

                                    {/* ORDER HEADER */}

                                    <div className="student-order-top">

                                        <div>

                                            <h3>
                                                Order #
                                                {
                                                    order.tokenNumber
                                                }
                                            </h3>

                                            <span>
                                                {new Date(
                                                    order.createdAt
                                                ).toLocaleString()}
                                            </span>

                                        </div>


                                        <span
                                            className={`order-status status-${order.status}`}
                                        >
                                            {getStatusText(
                                                order.status
                                            )}
                                        </span>

                                    </div>


                                    {/* READY NOTIFICATION */}

                                    {order.status ===
                                        "ready" && (

                                        <div className="ready-notification">

                                            <strong>
                                                🔔 Your order
                                                is ready!
                                            </strong>

                                            <p>
                                                Come to the
                                                mess counter
                                                to pick it up.
                                            </p>

                                        </div>
                                    )}


                                    {/* ORDER ITEMS */}

                                    <div className="student-order-items">

                                        {Array.isArray(
                                            order.items
                                        ) &&
                                            order.items.map(
                                                (
                                                    item,
                                                    index
                                                ) => (

                                                    <div
                                                        key={`${order._id}-${index}`}
                                                        className="student-order-item"
                                                    >

                                                        <span>
                                                            {
                                                                item.name
                                                            }
                                                            {" × "}
                                                            {
                                                                item.quantity
                                                            }
                                                        </span>

                                                        <strong>
                                                            ₹
                                                            {Number(
                                                                item.price ||
                                                                    0
                                                            ) *
                                                                item.quantity}
                                                        </strong>

                                                    </div>
                                                )
                                            )}

                                    </div>


                                    {/* TOTAL + STATUS */}

                                    <div className="student-order-bottom">

                                        <div>

                                            <span>
                                                Total
                                            </span>

                                            <strong>
                                                ₹
                                                {
                                                    order.totalAmount
                                                }
                                            </strong>

                                        </div>

                                        <p>
                                            {getStatusMessage(
                                                order.status
                                            )}
                                        </p>

                                    </div>


                                    {/* COLLECT BUTTON */}

                                    {order.status ===
                                        "ready" && (

                                        <button
                                            className="collect-order-btn"
                                            onClick={() =>
                                                collectOrder(
                                                    order._id
                                                )
                                            }
                                            disabled={
                                                collectingOrder ===
                                                order._id
                                            }
                                        >
                                            {collectingOrder ===
                                            order._id
                                                ? "Updating..."
                                                : "I've Collected My Order"}
                                        </button>
                                    )}


                                    {/* COLLECTED MESSAGE */}

                                    {order.status ===
                                        "collected" && (

                                        <div className="collected-message">
                                            ✓ Order collected
                                            successfully.
                                        </div>
                                    )}

                                </div>
                            )
                        )}

                    </div>

                </section>

            </div>

        </div>
    );
};

export default MyOrders;