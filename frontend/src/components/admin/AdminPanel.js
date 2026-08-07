import React, { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios';
import KanbanBoard from './KanbanBoard';
import '../../styles/AdminPanel.css';

const AdminPanel = () => {
  const [summary, setSummary] = useState(null);

  const fetchSummary = useCallback(async () => {
    const { data } = await api.get('/analytics/summary');
    setSummary(data);
  }, []);

  useEffect(() => {
    fetchSummary();
    const id = setInterval(fetchSummary, 10000);
    return () => clearInterval(id);
  }, [fetchSummary]);

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>Kitchen Order Board</h1>
        <div className="admin-summary-strip">
          <div>
            <strong>{summary?.todayOrders ?? '—'}</strong>
            <span>orders today</span>
          </div>
          <div>
            <strong>₹{summary?.todayRevenue ?? '—'}</strong>
            <span>revenue today</span>
          </div>
          <div>
            <strong>{summary?.pending ?? '—'}</strong>
            <span>pending</span>
          </div>
          <div>
            <strong>{summary?.preparing ?? '—'}</strong>
            <span>preparing</span>
          </div>
        </div>
      </div>

      <KanbanBoard />
    </div>
  );
};

export default AdminPanel;
