import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка реєстрації');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-deco">
        <div className="auth-ja">登録</div>
        <div className="auth-circles"><div/><div/><div/></div>
      </div>
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-brand-ja">鮨</span>
          <h1>Реєстрація</h1>
          <p>Приєднуйтесь до нашої спільноти</p>
        </div>

        <form onSubmit={handle} className="auth-form">
          {error && <div className="error-msg">{error}</div>}

          <div className="form-group">
            <label>Ім'я</label>
            <input type="text" value={form.name} required minLength={2}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Ваше ім'я" />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} required
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="your@email.com" />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input type="password" value={form.password} required minLength={6}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              placeholder="Мінімум 6 символів" />
          </div>

          <button type="submit" className="btn-red auth-submit" disabled={loading}>
            {loading ? 'Реєстрація...' : 'Зареєструватись'}
          </button>
        </form>

        <p className="auth-switch">
          Вже є аккаунт? <Link to="/login">Увійти</Link>
        </p>
      </div>
    </div>
  );
}
