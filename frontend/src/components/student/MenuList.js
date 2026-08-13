import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const MenuList = ({ onAddToOrder }) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/menu");

                console.log(
                    "Menu API response:",
                    response.data
                );

                const menuItems = Array.isArray(
                    response.data.menu
                )
                    ? response.data.menu
                    : [];

                setItems(menuItems);

            } catch (err) {
                console.error(
                    "Failed to fetch menu:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                    "Failed to load menu"
                );

                setItems([]);

            } finally {
                setLoading(false);
            }
        };

        fetchMenu();
    }, []);

    if (loading) {
        return (
            <div className="menu-container">
                <h2>Menu Items</h2>
                <p>Loading menu...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="menu-container">
                <h2>Menu Items</h2>

                <p style={{ color: "red" }}>
                    {error}
                </p>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="menu-container">
                <h2>Menu Items</h2>

                <p>
                    No menu items available today.
                </p>
            </div>
        );
    }

    return (
        <div className="menu-container">

            <h2>Menu Items</h2>

            <div className="menu-grid">

                {items.map((item) => {

                    const available =
                        item.isAvailable ??
                        item.available ??
                        true;

                    return (
                        <div
                            className="menu-card"
                            key={item._id}
                        >

                            <h3>{item.name}</h3>

                            {item.description && (
                                <p>
                                    {item.description}
                                </p>
                            )}

                            {item.category && (
                                <p>
                                    <strong>
                                        Category:
                                    </strong>{" "}
                                    {item.category}
                                </p>
                            )}

                            {item.price !== undefined && (
                                <p>
                                    <strong>
                                        Price:
                                    </strong>{" "}
                                    ₹{item.price}
                                </p>
                            )}

                            <p>
                                <strong>
                                    Status:
                                </strong>{" "}

                                {available
                                    ? "Available"
                                    : "Not Available"}
                            </p>


                            <button
                                className="add-to-order-btn"
                                disabled={!available}
                                onClick={() =>
                                    onAddToOrder(item)
                                }
                            >
                                {available
                                    ? "Add to Order"
                                    : "Unavailable"}
                            </button>

                        </div>
                    );
                })}

            </div>

        </div>
    );
};

export default MenuList;