import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import QueueCard from './QueueCard';
import MenuList from './MenuList';
import '../../styles/StudentDashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]); // [{ menuItemId, name, price, quantity }]
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState('');
  const [notes, setNotes] = useState('');

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item._id);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === item._id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItemId: item._id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const removeFromCart = (menuItemId) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    setPlaceError('');
    try {
      await api.post('/orders', {
        items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity })),
        notes,
      });
      setCart([]);
      setNotes('');
      navigate('/my-orders');
    } catch (err) {
      setPlaceError(err.response?.data?.message || 'Could not place order, please try again');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <div className="dashboard-main">
        <h1>Today's Menu</h1>
        <p className="dashboard-subtitle">
          Pre-order now and walk straight to pickup - no more standing in line.
        </p>
        <MenuList cart={cart} onAdd={addToCart} onRemove={removeFromCart} />
      </div>

      <aside className="dashboard-sidebar">
        <QueueCard />

        <div className="cart-card">
          <h2>Your Order</h2>
          {cart.length === 0 ? (
            <p className="cart-empty">Nothing added yet. Tap "Add to order" on any item.</p>
          ) : (
            <>
              <ul className="cart-list">
                {cart.map((c) => (
                  <li key={c.menuItemId}>
                    <span>
                      {c.name} × {c.quantity}
                    </span>
                    <span>₹{c.price * c.quantity}</span>
                  </li>
                ))}
              </ul>

              <textarea
                className="cart-notes"
                placeholder="Any notes for the kitchen? (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />

              <div className="cart-total">
                <span>Total ({totalItems} items)</span>
                <strong>₹{total}</strong>
              </div>

              {placeError && <p className="cart-error">{placeError}</p>}

              <button className="cart-checkout-btn" onClick={handlePlaceOrder} disabled={placing}>
                {placing ? 'Placing order...' : 'Place Pre-Order'}
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

export default StudentDashboard;
