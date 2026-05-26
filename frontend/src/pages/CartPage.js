import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../context/AuthContext';
import './CartPage.css';

export default function CartPage() {
  const { items, update, remove, clear, total } = useCart();
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleOrder = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/orders`, {
        items: items.map(i => ({ id: i.id, qty: i.qty })),
        address, comment
      });
      setSuccess(true);
      clear();
      setTimeout(() => navigate('/orders'), 2000);
    } catch (err) {
      alert(err.response?.data?.error || 'Помилка замовлення');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="cart-success">
      <div className="success-icon">✓</div>
      <h2>Замовлення прийнято!</h2>
      <p>Перенаправлення до історії замовлень...</p>
    </div>
  );

  if (items.length === 0) return (
    <div className="cart-empty">
      <div className="empty-icon">🛒</div>
      <h2>Кошик порожній</h2>
      <p>Додайте страви з меню, щоб зробити замовлення</p>
      <button className="btn-primary" onClick={() => navigate('/')}>Перейти до меню</button>
    </div>
  );

  return (
    <div className="page-container">
      <div className="cart-page">
        <div className="cart-section">
          <h1 className="section-title">
            <span className="title-ja">注文</span>
            Кошик
          </h1>
          <div className="cart-items">
            {items.map(item => (
              <div key={item.id} className="cart-item">
                <span className="item-emoji">{item.image}</span>
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <span className="item-unit-price">{item.price} ₴ / шт</span>
                </div>
                <div className="qty-control">
                  <button onClick={() => update(item.id, item.qty - 1)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => update(item.id, item.qty + 1)}>+</button>
                </div>
                <span className="item-total">{item.price * item.qty} ₴</span>
                <button className="remove-btn" onClick={() => remove(item.id)}>✕</button>
              </div>
            ))}
          </div>
        </div>

        <div className="order-summary">
          <h2>Оформлення</h2>
          <div className="form-group">
            <label>Адреса доставки</label>
            <input type="text" value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Вул. Сакури, 1 або залишіть порожнім для самовивозу" />
          </div>
          <div className="form-group">
            <label>Коментар</label>
            <textarea value={comment} rows={3}
              onChange={e => setComment(e.target.value)}
              placeholder="Побажання до замовлення..." />
          </div>
          <div className="summary-divider"/>
          <div className="summary-rows">
            <div><span>Позиції</span><span>{items.length} страв</span></div>
            <div><span>Кількість</span><span>{items.reduce((s,i) => s+i.qty, 0)} шт</span></div>
          </div>
          <div className="summary-total">
            <span>Разом</span>
            <span>{total} ₴</span>
          </div>
          <button className="btn-red order-btn" onClick={handleOrder} disabled={loading}>
            {loading ? 'Оформлення...' : 'Підтвердити замовлення'}
          </button>
        </div>
      </div>
    </div>
  );
}
