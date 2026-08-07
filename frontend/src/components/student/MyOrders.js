import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios';
import '../../styles/MyOrders.css';

const STATUS_LABEL = {
  pending: 'Pending',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  collected: 'Collected',
  cancelled: 'Cancelled',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    const { data } = await api.get('/orders/mine');
    setOrders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
    // Poll every 10s so a student sees their order flip to "Ready" without refreshing
    const id = setInterval(fetchOrders, 10000);
    return () => clearInterval(id);
  }, [fetchOrders]);

  if (loading) return <p className="orders-empty">Loading your orders...</p>;
  if (orders.length === 0) return <p className="orders-empty">You haven't placed any orders yet.</p>;

  return (
    <div className="my-orders">
      <h1>My Orders</h1>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order._id} className={`order-card order-card--${order.status}`}>
            <div className="order-card-top">
              <span className="order-token">Token #{order.tokenNumber}</span>
              <span className={`order-status order-status--${order.status}`}>
                {STATUS_LABEL[order.status]}
              </span>
            </div>

            <ul className="order-items">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>

            <div className="order-card-bottom">
              <span>₹{order.totalAmount}</span>
              <span>{new Date(order.placedAt).toLocaleTimeString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
