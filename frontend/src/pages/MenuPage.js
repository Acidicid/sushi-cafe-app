import { useState, useEffect } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { API } from '../context/AuthContext';
import './MenuPage.css';

const CATEGORIES = [
  { id: 'all', label: 'Всі страви', ja: '全部' },
  { id: 'rolls', label: 'Роли', ja: 'ロール' },
  { id: 'nigiri', label: 'Нігірі', ja: '握り' },
  { id: 'sashimi', label: 'Сашімі', ja: '刺身' },
  { id: 'drinks', label: 'Напої', ja: '飲み物' },
];

const STATUS_LABELS = { pending: 'Очікує', preparing: 'Готується', ready: 'Готово', delivered: 'Доставлено' };

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [added, setAdded] = useState({});
  const [modal, setModal] = useState(null);
  const { add, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (search) params.set('search', search);
    axios.get(`${API}/menu?${params}`)
      .then(r => setItems(r.data))
      .finally(() => setLoading(false));
  }, [category, search]);

  const handleAdd = (item, e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    add(item);
    setAdded(p => ({ ...p, [item.id]: true }));
    setTimeout(() => setAdded(p => ({ ...p, [item.id]: false })), 1200);
  };

  return (
    <div className="menu-page">
      {/* Hero */}
      <header className="menu-hero">
        <div className="hero-content">
          <div className="hero-ja">料理</div>
          <h1>Вишукане меню</h1>
          <p>Автентична японська кухня з найсвіжіших інгредієнтів</p>
        </div>
        <div className="hero-pattern"/>
      </header>

      <div className="page-container">
        {/* Search */}
        <div className="search-bar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Пошук страв..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch('')} className="search-clear">✕</button>}
        </div>

        {/* Categories */}
        <nav className="category-tabs">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`cat-tab ${category === c.id ? 'active' : ''}`}
            >
              <span className="cat-ja">{c.ja}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </nav>

        {/* Grid */}
        {loading ? (
          <div className="menu-loading">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card"/>)}
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <span>🔍</span>
            <p>Нічого не знайдено</p>
          </div>
        ) : (
          <div className="menu-grid">
            {items.map(item => (
              <article
                key={item.id}
                className={`menu-card ${item.popular ? 'popular' : ''}`}
                onClick={() => setModal(item)}
              >
                {item.popular && <div className="popular-badge">Хіт</div>}
                <div className="card-emoji">{item.image}</div>
                <div className="card-body">
                  <div className="card-header">
                    <h3>{item.name}</h3>
                    <div className="card-tags">
                      {item.spicy && <span className="tag tag-spicy">🌶</span>}
                      {item.vegan && <span className="tag tag-vegan">🌱</span>}
                    </div>
                  </div>
                  <p className="card-desc">{item.description}</p>
                  <div className="card-meta">
                    <span className="card-weight">{item.weight}г</span>
                    <div className="card-rating">★ {item.rating}</div>
                  </div>
                  <div className="card-footer">
                    <span className="card-price">{item.price} ₴</span>
                    <button
                      className={`add-btn ${added[item.id] ? 'added' : ''}`}
                      onClick={e => handleAdd(item, e)}
                    >
                      {added[item.id] ? '✓' : '+'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            <div className="modal-emoji">{modal.image}</div>
            <div className="modal-body">
              <div className="modal-tags">
                <span className="cat-label">{CATEGORIES.find(c => c.id === modal.category)?.label}</span>
                {modal.spicy && <span className="tag tag-spicy">Гостре 🌶</span>}
                {modal.vegan && <span className="tag tag-vegan">Веган 🌱</span>}
              </div>
              <h2>{modal.name}</h2>
              <p className="modal-name-en">{modal.nameEn}</p>
              <p className="modal-desc">{modal.description}</p>
              <div className="modal-info">
                <div><span>Вага</span><strong>{modal.weight}г</strong></div>
                <div><span>Рейтинг</span><strong>★ {modal.rating}</strong></div>
              </div>
              <div className="modal-ingredients">
                <h4>Склад:</h4>
                <div className="ingredients-list">
                  {modal.ingredients.map(i => <span key={i} className="ingredient">{i}</span>)}
                </div>
              </div>
              <div className="modal-footer">
                <span className="modal-price">{modal.price} ₴</span>
                <button className="btn-red" onClick={e => { handleAdd(modal, e); setModal(null); }}>
                  Додати до кошика
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
