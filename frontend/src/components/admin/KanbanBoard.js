import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios';
import OrderCard from './OrderCard';
import '../../styles/KanbanBoard.css';

const COLUMNS = [
  { key: 'pending', title: 'Pending' },
  { key: 'preparing', title: 'Preparing' },
  { key: 'ready', title: 'Ready' },
  { key: 'collected', title: 'Collected' },
];

const KanbanBoard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    // pull everything relevant to today's board in one go
    const { data } = await api.get('/orders', {
      params: { status: 'pending,preparing,ready,collected' },
    });
    setOrders(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
    // Short-poll the board every 10s so new pre-orders show up automatically
    const id = setInterval(fetchOrders, 10000);
    return () => clearInterval(id);
  }, [fetchOrders]);

  const handleAdvance = async (orderId, nextStatus) => {
    // optimistic update for a snappier feel
    setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: nextStatus } : o)));
    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus });
    } catch (err) {
      fetchOrders(); // rollback by re-syncing with the server
      alert(err.response?.data?.message || 'Could not update order status');
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.patch(`/orders/${orderId}/status`, { status: 'cancelled' });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel order');
    }
  };

  if (loading) return <p>Loading kitchen board...</p>;

  return (
    <div className="kanban-board">
      {COLUMNS.map((col) => {
        const columnOrders = orders
          .filter((o) => o.status === col.key)
          .slice() // avoid mutating state
          .sort((a, b) => new Date(a.placedAt) - new Date(b.placedAt));

        return (
          <div key={col.key} className="kanban-column">
            <div className="kanban-column-header">
              <span>{col.title}</span>
              <span className="kanban-count">{columnOrders.length}</span>
            </div>
            <div className="kanban-column-body">
              {columnOrders.length === 0 && <p className="kanban-empty">No orders</p>}
              {columnOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  onAdvance={handleAdvance}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
