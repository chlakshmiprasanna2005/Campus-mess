import React from 'react';

const NEXT_STATUS = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'collected',
};

const NEXT_LABEL = {
  pending: 'Start preparing',
  preparing: 'Mark ready',
  ready: 'Mark collected',
};

const OrderCard = ({ order, onAdvance, onCancel }) => {
  const elapsedMinutes = Math.floor((Date.now() - new Date(order.placedAt).getTime()) / 60000);

  return (
    <div className="kanban-order-card">
      <div className="kanban-order-top">
        <span className="kanban-order-token">#{order.tokenNumber}</span>
        <span className="kanban-order-time">{elapsedMinutes}m ago</span>
      </div>

      <p className="kanban-order-student">{order.student?.name || 'Student'}</p>

      <ul className="kanban-order-items">
        {order.items.map((item, idx) => (
          <li key={idx}>
            {item.quantity}× {item.name}
          </li>
        ))}
      </ul>

      {order.notes && <p className="kanban-order-notes">Note: {order.notes}</p>}

      <div className="kanban-order-actions">
        {NEXT_STATUS[order.status] && (
          <button className="kanban-btn-advance" onClick={() => onAdvance(order._id, NEXT_STATUS[order.status])}>
            {NEXT_LABEL[order.status]}
          </button>
        )}
        {order.status !== 'collected' && order.status !== 'cancelled' && (
          <button className="kanban-btn-cancel" onClick={() => onCancel(order._id)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderCard;
