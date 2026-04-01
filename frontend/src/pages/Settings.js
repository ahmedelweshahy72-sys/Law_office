import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const [office, setOffice] = useState({ name:'مكتب المستشار حسين الوشاحي', address:'الزقازيق، الشرقية، مصر', phone:'01234567890', email:'info@alwishahi.law', website:'' });
  const [pwd, setPwd] = useState({ current:'', new:'', confirm:'' });

  const saveOffice = () => toast.success('✅ تم حفظ بيانات المكتب');
  const savePwd = () => { if (pwd.new !== pwd.confirm) return toast.error('كلمة المرور غير متطابقة'); toast.success('✅ تم تغيير كلمة المرور'); };

  const users = [
    { name:'حسين الوشاحي', email:'admin@alwishahi.law', role:'مدير', status:'نشط' },
    { name:'أحمد محمد', email:'lawyer@alwishahi.law', role:'محامي', status:'نشط' },
    { name:'سارة يوسف', email:'sara@alwishahi.law', role:'موظف', status:'نشط' },
  ];
  const roleVariant = { مدير:'danger', محامي:'info', موظف:'gray' };

  return (
    <div>
      <div className="page-header"><h1>الإعدادات</h1></div>
      <div className="grid-2">
        <div>
          <div className="card mb-4">
            <div className="card-header"><span className="card-title">🏢 معلومات المكتب</span></div>
            <div className="card-body">
              {[['name','اسم المكتب'],['address','العنوان'],['phone','الهاتف'],['email','البريد الإلكتروني'],['website','الموقع الإلكتروني']].map(([k,l])=>(
                <div className="form-group" key={k}>
                  <label className="form-label">{l}</label>
                  <input className="form-control" dir={['phone','email','website'].includes(k)?'ltr':'rtl'} value={office[k]} onChange={e=>setOffice(o=>({...o,[k]:e.target.value}))} />
                </div>
              ))}
              <button className="btn btn-primary" onClick={saveOffice}>حفظ التغييرات</button>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">🔑 تغيير كلمة المرور</span></div>
            <div className="card-body">
              {[['current','كلمة المرور الحالية'],['new','كلمة المرور الجديدة'],['confirm','تأكيد كلمة المرور']].map(([k,l])=>(
                <div className="form-group" key={k}>
                  <label className="form-label">{l}</label>
                  <input type="password" className="form-control" dir="ltr" value={pwd[k]} onChange={e=>setPwd(p=>({...p,[k]:e.target.value}))} placeholder="••••••••" />
                </div>
              ))}
              <button className="btn btn-primary" onClick={savePwd}>تحديث كلمة المرور</button>
            </div>
          </div>
        </div>
        <div>
          <div className="card">
            <div className="card-header"><span className="card-title">👥 المستخدمون والصلاحيات</span></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>المستخدم</th><th>البريد</th><th>الدور</th><th>الحالة</th><th></th></tr></thead>
                <tbody>
                  {users.map(u=>(
                    <tr key={u.email}>
                      <td style={{fontWeight:600}}>{u.name}</td>
                      <td dir="ltr" style={{fontSize:'12px'}}>{u.email}</td>
                      <td><span className={`badge badge-${roleVariant[u.role]}`}>{u.role}</span></td>
                      <td><span className="badge badge-success">{u.status}</span></td>
                      <td><button className="btn-icon">✏️</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{padding:'14px 20px',borderTop:'1px solid var(--border)'}}>
              <button className="btn btn-primary" onClick={()=>toast.success('قريباً: إضافة مستخدم جديد')}>+ إضافة مستخدم</button>
            </div>
          </div>
          <div className="card" style={{marginTop:'18px'}}>
            <div className="card-header"><span className="card-title">⚙️ إعدادات النظام</span></div>
            <div className="card-body">
              {[['تنبيهات الجلسات','إشعارات تلقائية قبل الجلسة بيوم'],['تنبيهات المدفوعات','إشعار عند تأخر المدفوعات'],['السجل اليومي','تسجيل جميع العمليات']].map(([t,d])=>(
                <div key={t} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid var(--border-light)'}}>
                  <div><div style={{fontSize:'13px',fontWeight:'600'}}>{t}</div><div style={{fontSize:'11.5px',color:'var(--text-muted)',marginTop:'2px'}}>{d}</div></div>
                  <button className="btn btn-success btn-sm" onClick={()=>toast.success(`تم تفعيل: ${t}`)}>مفعّل</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
