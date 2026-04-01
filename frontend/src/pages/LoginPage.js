import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('يرجى إدخال البيانات');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('مرحباً بك!');
      navigate('/dashboard');
    } catch {
      toast.error('بيانات الدخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'var(--cream)' }}>
      {/* Left decorative panel */}
      <div style={{ flex:1, background:'var(--navy)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'48px', '@media(maxWidth:768px)': { display:'none' } }}>
        <div style={{ fontSize:'64px', marginBottom:'24px' }}>⚖️</div>
        <h1 style={{ color:'var(--gold)', fontSize:'26px', fontWeight:'800', textAlign:'center', lineHeight:'1.4' }}>
          مكتب المستشار<br />حسين الوشاحي
        </h1>
        <p style={{ color:'rgba(255,255,255,0.5)', marginTop:'12px', textAlign:'center', fontSize:'14px', lineHeight:'1.8' }}>
          للمحاماة والاستشارات القانونية<br />
          نظام إدارة متكامل وشامل
        </p>
        <div style={{ marginTop:'40px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', width:'100%', maxWidth:'340px' }}>
          {['إدارة العملاء', 'متابعة القضايا', 'جدولة الجلسات', 'نظام الأتعاب'].map(f => (
            <div key={f} style={{ background:'rgba(255,255,255,0.07)', borderRadius:'8px', padding:'12px', textAlign:'center', fontSize:'12.5px', color:'rgba(255,255,255,0.7)', border:'1px solid rgba(255,255,255,0.1)' }}>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Login form */}
      <div style={{ width:'440px', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px', background:'white' }}>
        <div style={{ width:'100%', maxWidth:'340px' }}>
          <div style={{ textAlign:'center', marginBottom:'32px' }}>
            <div style={{ fontSize:'40px', marginBottom:'10px' }}>🔐</div>
            <h2 style={{ fontSize:'22px', fontWeight:'800', color:'var(--navy)' }}>تسجيل الدخول</h2>
            <p style={{ color:'#888', fontSize:'13px', marginTop:'6px' }}>أدخل بيانات حسابك للمتابعة</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني</label>
              <input className="form-control" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="example@alwishahi.law" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">كلمة المرور</label>
              <input className="form-control" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'11px', fontSize:'14px', marginTop:'8px' }}>
              {loading ? '⏳ جارٍ الدخول...' : '🚀 دخول'}
            </button>
          </form>

          <div style={{ marginTop:'24px', padding:'14px', background:'var(--gold-bg)', borderRadius:'8px', border:'1px solid var(--gold-light)' }}>
            <div style={{ fontSize:'11.5px', fontWeight:'700', color:'var(--gold-dark)', marginBottom:'6px' }}>بيانات تجريبية:</div>
            <div style={{ fontSize:'11.5px', color:'#666', lineHeight:'1.9' }}>
              <span style={{ color:'var(--navy)', fontWeight:'600' }}>مدير:</span> admin@alwishahi.law / admin123456<br/>
              <span style={{ color:'var(--navy)', fontWeight:'600' }}>محامي:</span> lawyer@alwishahi.law / lawyer123456
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
