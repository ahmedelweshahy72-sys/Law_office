import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@alwishahi.law', password: 'admin123456' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('أهلاً وسهلاً!');
      navigate('/');
    } catch (err) {
      toast.error('بيانات الدخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="icon">⚖️</div>
          <h1>مكتب المستشار حسين الوشاحي</h1>
          <p>للمحاماة والاستشارات القانونية</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">البريد الإلكتروني</label>
            <input
              className="form-control"
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="admin@alwishahi.law"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">كلمة المرور</label>
            <input
              className="form-control"
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px', marginTop: '8px' }} disabled={loading}>
            {loading ? 'جاري تسجيل الدخول...' : '🔐 تسجيل الدخول'}
          </button>
        </form>

        <div style={{ marginTop: '20px', padding: '14px', background: '#F8F6F0', borderRadius: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
          <div style={{ fontWeight: '600', marginBottom: '6px', color: 'var(--navy)' }}>بيانات تجريبية:</div>
          <div>مدير: admin@alwishahi.law / admin123456</div>
          <div>محامي: lawyer@alwishahi.law / lawyer123456</div>
        </div>
      </div>
    </div>
  );
}
