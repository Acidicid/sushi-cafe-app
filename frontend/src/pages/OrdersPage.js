import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../context/AuthContext';
import './OrdersPage.css';

const STATUS_LABELS = {
  pending: { label: 'Очікує', class: 'status-pending' },
  preparing: { label: 'Готується', class: 'status-preparing' },
  ready: { label: 'Готово', class: 'status-ready' },
  delivered: { label: 'Доставлено', class: 'status-delivered' },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/orders/my`)
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"/>
      <span>Завантаження замовлень...</span>
    </div>
  );

  return (
    <div className="page-container">
      <h1 className="section-title">
        <span className="title-ja">注文履歴</span>
        Мої замовлення
      </h1>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <span>📋</span>
          <p>У вас ще немає замовлень</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-head">
                <div>
                  <span className="order-id">Замовлення #{order.id}</span>
                  <span className="order-date">
                    {new Date(order.createdAt).toLocaleString('uk-UA', {
                      day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                <span className={`status-badge ${STATUS_LABELS[order.status]?.class}`}>
                  {STATUS_LABELS[order.status]?.label || order.status}
                </span>
              </div>

              <div className="order-items">
                {order.items.map((item, i) => (
                  <span key={i} className="order-item-tag">
                    {item.name} × {item.qty}
                  </span>
                ))}
              </div>

              {order.address && order.address !== 'Самовивіз' && (
                <div className="order-meta">📍 {order.address}</div>
              )}
              {order.comment && (
                <div className="order-meta">💬 {order.comment}</div>
              )}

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
