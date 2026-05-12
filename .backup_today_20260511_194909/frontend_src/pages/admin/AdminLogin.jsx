import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ user: '', pwd: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(form.user, form.pwd);
      navigate('/admin');
    } catch (err) {
      setErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>管理員登入</h2>
        <p className="subtitle">請輸入帳號密碼以進入管理後台</p>
        {err && <div className="error-msg">{err}</div>}
        <form onSubmit={handleSubmit}>
          <input placeholder="帳號" value={form.user} onChange={e => setForm({ ...form, user: e.target.value })} required autoFocus />
          <input type="password" placeholder="密碼" value={form.pwd} onChange={e => setForm({ ...form, pwd: e.target.value })} required />
          <button type="submit" disabled={loading}>
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
      </div>
    </div>
  );
}
