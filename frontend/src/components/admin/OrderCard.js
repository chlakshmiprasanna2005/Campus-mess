import React from "react";


const NEXT_STATUS = {
    pending: "preparing",
    preparing: "ready"
};


const NEXT_LABEL = {
    pending: "Start Preparing",
    preparing: "Mark Ready"
};


const OrderCard = ({
    order,
    onAdvance,
    onCancel
}) => {

    const elapsedMinutes = Math.max(
        0,
        Math.floor(
            (
                Date.now() -
                new Date(order.placedAt).getTime()
            ) / 60000
        )
    );


    return (
        <div className="kanban-order-card">

            {/* Order header */}
            <div className="kanban-order-top">

                <span className="kanban-order-token">
                    #{order.tokenNumber}
                </span>

                <span className="kanban-order-time">
                    {elapsedMinutes}m ago
                </span>

            </div>


            {/* Student name */}
            <p className="kanban-order-student">
                {order.student?.name || "Student"}
            </p>


            {/* Student roll number */}
            {order.student?.rollNumber && (
                <p className="kanban-order-roll">
                    Roll No: {order.student.rollNumber}
                </p>
            )}


            {/* Ordered items */}
            <ul className="kanban-order-items">

                {Array.isArray(order.items) &&
                    order.items.map(
                        (item, index) => (
                            <li key={index}>
                                {item.quantity} ×{" "}
                                {item.name}
                            </li>
                        )
                    )}

            </ul>


            {/* Total */}
            <div className="kanban-order-total">

                <span>
                    Total
                </span>

                <strong>
                    ₹{order.totalAmount}
                </strong>

            </div>


            {/* Notes */}
            {order.notes && (
                <p className="kanban-order-notes">
                    <strong>Note:</strong>{" "}
                    {order.notes}
                </p>
            )}


            {/* Order status */}
            <div className="kanban-order-status">

                <span>
                    Status
                </span>

                <strong>
                    {order.status}
                </strong>

            </div>


            {/* Buttons */}
            <div className="kanban-order-actions">

                {/* Pending → Preparing */}
                {NEXT_STATUS[order.status] && (
                    <button
                        className="kanban-btn-advance"
                        onClick={() =>
                            onAdvance(
                                order._id,
                                NEXT_STATUS[
                                    order.status
                                ]
                            )
                        }
                    >
                        {
                            NEXT_LABEL[
                                order.status
                            ]
                        }
                    </button>
                )}


                {/* Cancel pending/preparing orders */}
                {(
                    order.status === "pending" ||
                    order.status === "preparing"
                ) && (
                    <button
                        className="kanban-btn-cancel"
                        onClick={() =>
                            onCancel(order._id)
                        }
                    >
                        Cancel
                    </button>
                )}


                {/* Ready status */}
                {order.status === "ready" && (
                    <p className="kanban-ready-message">
                        Waiting for student pickup
                    </p>
                )}


                {/* Collected status */}
                {order.status === "collected" && (
                    <p className="kanban-collected-message">
                        Order collected
                    </p>
                )}

            </div>

        </div>
    );
};


export default OrderCard;