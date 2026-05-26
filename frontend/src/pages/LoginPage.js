import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-deco">
        <div className="auth-ja">入る</div>
        <div className="auth-circles">
          <div/><div/><div/>
        </div>
      </div>
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-brand-ja">鮨</span>
          <h1>Вхід</h1>
          <p>Раді бачити вас знову</p>
        </div>

        <form onSubmit={handle} className="auth-form">
          {error && <div className="error-msg">{error}</div>}

          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} required
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="your@email.com" />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input type="password" value={form.password} required
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              placeholder="••••••••" />
          </div>

          <button type="submit" className="btn-red auth-submit" disabled={loading}>
            {loading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>

        <div className="auth-hint">
          <strong>Тестові аккаунти:</strong><br/>
          admin@sushi.ua / admin123<br/>
          guest@sushi.ua / guest123
        </div>

        <p className="auth-switch">
          Ще немає аккаунту? <Link to="/register">Зареєструватись</Link>
        </p>
      </div>
    </div>
  );
}
