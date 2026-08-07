import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import '../../styles/MenuList.css';

const CATEGORIES = ['all', 'breakfast', 'lunch', 'dinner', 'snacks', 'beverages'];

const MenuList = ({ cart, onAdd, onRemove }) => {
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      try {
        const params = activeCategory !== 'all' ? { category: activeCategory } : {};
        const { data } = await api.get('/menu', { params });
        setItems(data);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [activeCategory]);

  const qtyInCart = (id) => cart.find((c) => c.menuItemId === id)?.quantity || 0;

  return (
    <div className="menu-list">
      <div className="menu-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`menu-tab ${activeCategory === cat ? 'menu-tab--active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat[0].toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="menu-empty">Loading menu...</p>
      ) : items.length === 0 ? (
        <p className="menu-empty">No items available in this category right now.</p>
      ) : (
        <div className="menu-grid">
          {items.map((item) => {
            const qty = qtyInCart(item._id);
            return (
              <div key={item._id} className="menu-item-card">
                <div className="menu-item-top">
                  <h3>{item.name}</h3>
                  <span className="menu-item-price">₹{item.price}</span>
                </div>
                {item.description && <p className="menu-item-desc">{item.description}</p>}
                <div className="menu-item-meta">
                  <span>⏱ ~{item.prepTimeMinutes} min</span>
                  {item.dailyStock !== null && item.dailyStock !== undefined && (
                    <span>{item.dailyStock} left</span>
                  )}
                </div>

                {qty === 0 ? (
                  <button className="menu-item-add" onClick={() => onAdd(item)}>
                    Add to order
                  </button>
                ) : (
                  <div className="menu-item-qty">
                    <button onClick={() => onRemove(item._id)}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => onAdd(item)}>+</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MenuList;
