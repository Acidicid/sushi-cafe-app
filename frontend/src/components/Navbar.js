import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-ja">鮨</span>
          <div className="brand-text">
            <span className="brand-name">SAKURA</span>
            <span className="brand-sub">SUSHI CAFÉ</span>
          </div>
        </Link>

        <div className="navbar-links">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Меню</Link>
          {user && <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>Замовлення</Link>}
          {user?.role === 'admin' && <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>Адмін</Link>}
        </div>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/cart" className={`cart-btn ${count > 0 ? 'has-items' : ''}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
                {count > 0 && <span className="cart-badge">{count}</span>}
              </Link>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <button onClick={handleLogout} className="logout-btn">Вийти</button>
              </div>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-ghost">Увійти</Link>
              <Link to="/register" className="btn-primary">Реєстрація</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
