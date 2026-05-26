import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import './AdminPage.css';

const STATUSES = ['pending', 'preparing', 'ready', 'delivered'];
const STATUS_LABELS = {
  pending: { label: 'Очікує', class: 'status-pending' },
  preparing: { label: 'Готується', class: 'status-preparing' },
  ready: { label: 'Готово', class: 'status-ready' },
  delivered: { label: 'Доставлено', class: 'status-delivered' },
};

export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchOrders = () => {
    axios.get(`${API}/orders`)
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); const t = setInterval(fetchOrders, 15000); return () => clearInterval(t); }, []);

  const updateStatus = async (id, status) => {
    await axios.patch(`${API}/orders/${id}/status`, { status });
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: orders.filter(o => o.status === s).length }), {});

  if (loading) return <div className="loading-screen"><div className="spinner"/><span>Завантаження...</span></div>;

  return (
    <div className="page-container">
      <div className="admin-header">
        <h1 className="section-title">
          <span className="title-ja">管理</span>
          Панель адміністратора
        </h1>
        <button onClick={fetchOrders} className="btn-ghost refresh-btn">↻ Оновити</button>
      </div>

      {/* Stats */}
      <div className="admin-stats">
        {STATUSES.map(s => (
          <div key={s} className="stat-card">
            <span className={`status-badge ${STATUS_LABELS[s].class}`}>{STATUS_LABELS[s].label}</span>
            <strong>{counts[s] || 0}</strong>
          </div>
        ))}
        <div className="stat-card">
          <span className="stat-label">Загальна виручка</span>
          <strong>{orders.reduce((s, o) => s + o.total, 0)} ₴</strong>
        </div>
      </div>

      {/* Filter */}
      <div className="admin-filters">
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`filter-btn ${filter === s ? 'active' : ''}`}>
            {s === 'all' ? 'Всі' : STATUS_LABELS[s].label}
            {s !== 'all' && counts[s] > 0 && <span className="filter-count">{counts[s]}</span>}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="orders-empty"><span>📋</span><p>Замовлень немає</p></div>
      ) : (
        <div className="admin-orders">
          {filtered.map(order => (
            <div key={order.id} className={`admin-order-card status-border-${order.status}`}>
              <div className="order-head">
                <div>
                  <span className="order-id">#{order.id} — {order.userName}</span>
                  <span className="order-date">
                    {new Date(order.createdAt).toLocaleString('uk-UA', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className="admin-actions">
                  <select
                    value={order.status}
                    onChange={e => updateStatus(order.id, e.target.value)}
                    className="status-select"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s].label}</option>)}
                  </select>
                </div>
              </div>

              <div className="order-items">
                {order.items.map((item, i) => (
                  <span key={i} className="order-item-tag">{item.name} × {item.qty}</span>
                ))}
              </div>

              {order.address && <div className="order-meta">📍 {order.address}</div>}
              {order.comment && <div className="order-meta">💬 {order.comment}</div>}

              <div className="order-total">
                <span>Разом</span>
                <strong>{order.total} ₴</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
