import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import '../../styles/Analytics.css';

const Analytics = () => {
  const [peakHours, setPeakHours] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [fulfillment, setFulfillment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [hoursRes, itemsRes, fulfillRes] = await Promise.all([
        api.get('/analytics/peak-hours'),
        api.get('/analytics/popular-items', { params: { limit: 8 } }),
        api.get('/analytics/fulfillment-time'),
      ]);
      setPeakHours(hoursRes.data);
      setPopularItems(itemsRes.data);
      setFulfillment(fulfillRes.data);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <p className="analytics-loading">Crunching the numbers...</p>;

  const maxHourCount = Math.max(...peakHours.map((h) => h.orderCount), 1);
  const maxItemQty = Math.max(...popularItems.map((i) => i.totalQuantity), 1);

  const fmtHour = (h) => {
    const period = h < 12 ? 'AM' : 'PM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}${period}`;
  };

  const round1 = (n) => (n === null || n === undefined ? '—' : Math.round(n * 10) / 10);

  return (
    <div className="analytics">
      <h1>Kitchen Analytics</h1>

      <section className="analytics-section">
        <h2>Peak Rush Hours</h2>
        <div className="bar-chart">
          {peakHours.map((h) => (
            <div key={h.hour} className="bar-chart-col">
              <div
                className="bar-chart-bar"
                style={{ height: `${(h.orderCount / maxHourCount) * 100}%` }}
                title={`${h.orderCount} orders`}
              />
              <span className="bar-chart-label">{fmtHour(h.hour)}</span>
            </div>
          ))}
          {peakHours.length === 0 && <p className="analytics-empty">No order data yet.</p>}
        </div>
      </section>

      <section className="analytics-section">
        <h2>Most Popular Items</h2>
        <div className="popular-items-list">
          {popularItems.map((item) => (
            <div key={item.menuItemId} className="popular-item-row">
              <span className="popular-item-name">{item.name}</span>
              <div className="popular-item-bar-track">
                <div
                  className="popular-item-bar-fill"
                  style={{ width: `${(item.totalQuantity / maxItemQty) * 100}%` }}
                />
              </div>
              <span className="popular-item-qty">{item.totalQuantity} sold</span>
            </div>
          ))}
          {popularItems.length === 0 && <p className="analytics-empty">No order data yet.</p>}
        </div>
      </section>

      <section className="analytics-section">
        <h2>Average Fulfillment Time</h2>
        <div className="fulfillment-grid">
          <div className="fulfillment-stat">
            <strong>{round1(fulfillment?.avgWaitBeforePrepMinutes)}</strong>
            <span>min queued before prep starts</span>
          </div>
          <div className="fulfillment-stat">
            <strong>{round1(fulfillment?.avgPrepMinutes)}</strong>
            <span>min actual cooking time</span>
          </div>
          <div className="fulfillment-stat">
            <strong>{round1(fulfillment?.avgPickupWaitMinutes)}</strong>
            <span>min sitting ready before pickup</span>
          </div>
          <div className="fulfillment-stat fulfillment-stat--total">
            <strong>{round1(fulfillment?.avgTotalMinutes)}</strong>
            <span>min total, order to collection</span>
          </div>
        </div>
        <p className="analytics-sample-size">Based on {fulfillment?.sampleSize || 0} collected orders</p>
      </section>
    </div>
  );
};

export default Analytics;
