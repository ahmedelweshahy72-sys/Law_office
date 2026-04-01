import React, { useState, useEffect } from 'react';
import { expensesAPI, feesAPI, paymentsAPI, casesAPI, clientsAPI, reportsAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, StatCard, PageHeader, ProgressBar } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const EXPENSE_TYPES = ['رسوم قضائية','مواصلات','قرطاسية','خبير','أتعاب مساعد','أخرى'];

// ── ExpensesPage ───────────────────────────────────────
export function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ type:'رسوم قضائية', amount:'', date: new Date().toISOString().slice(0,10), description:'', case:'' });
  const [cases, setCases] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchExpenses = async () => {
    setLoading(true);
    try { const d = await expensesAPI.getAll(); setExpenses(d.data || DEMO_EXPENSES); }
    catch { setExpenses(DEMO_EXPENSES); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchExpenses(); }, []);
  useEffect(() => {
    casesAPI.getAll({ limit:100 }).then(d => setCases(d.cases || [])).catch(() => {});
  }, []);

  const total = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const monthTotal = expenses.filter(e => {
    const d = new Date(e.date || e.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const handleSave = async () => {
    if (!form.amount || !form.date) return toast.error('المبلغ والتاريخ إلزاميان');
    setSaving(true);
    try {
      await expensesAPI.create({ ...form, amount: Number(form.amount) });
      toast.success('✅ تم تسجيل المصروف');
      setModalOpen(false); fetchExpenses();
    } catch { } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await expensesAPI.delete(id); toast.success('تم الحذف'); fetchExpenses(); } catch { }
  };

  const typeColors = { 'رسوم قضائية':'badge-info', 'مواصلات':'badge-warning', 'قرطاسية':'badge-gray', 'خبير':'badge-danger', 'أتعاب مساعد':'badge-purple', 'أخرى':'badge-gray' };

  return (
    <div>
      <PageHeader title="المصاريف" subtitle="متابعة وتسجيل مصاريف المكتب والقضايا">
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ تسجيل مصروف</button>
      </PageHeader>

      <div className="stats-grid stats-grid-3" style={{ marginBottom:'20px' }}>
        <StatCard label="إجمالي المصاريف" value={`${total.toLocaleString()} ج`} sub="كل الوقت" color="red" />
        <StatCard label="مصاريف هذا الشهر" value={`${monthTotal.toLocaleString()} ج`} sub={new Date().toLocaleString('ar-EG', { month:'long' })} />
        <StatCard label="عدد العمليات" value={expenses.length} sub="إجمالي المصاريف المسجلة" color="blue" />
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>التاريخ</th><th>نوع المصروف</th><th>القضية</th><th>المبلغ</th><th>الوصف</th><th>إجراءات</th></tr></thead>
              <tbody>
                {expenses.map((e, i) => (
                  <tr key={e._id || i}>
                    <td>{new Date(e.date || e.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td><span className={`badge ${typeColors[e.type] || 'badge-gray'}`}>{e.type}</span></td>
                    <td style={{ color:'#888', fontSize:'12px' }}>{e.case?.caseNumber ? `${e.case.caseNumber}/${e.case.year}` : '—'}</td>
                    <td style={{ fontWeight:'700', color:'#EF4444' }}>{Number(e.amount).toLocaleString()} ج</td>
                    <td style={{ color:'#666', fontSize:'12.5px' }}>{e.description || '—'}</td>
                    <td><div className="table-actions">
                      <button className="btn btn-ghost btn-icon" onClick={() => setDeleteId(e._id)}>🗑️</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="تسجيل مصروف جديد" icon="💸">
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">نوع المصروف <span className="required">*</span></label>
              <select className="form-control" value={form.type} onChange={e => setForm(f=>({...f,type:e.target.value}))}>
                {EXPENSE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">المبلغ (جنيه) <span className="required">*</span></label>
              <input type="number" className="form-control" value={form.amount} onChange={e => setForm(f=>({...f,amount:e.target.value}))} placeholder="0" min="0" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">التاريخ <span className="required">*</span></label>
              <input type="date" className="form-control" value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} />
            </div>
            <div className="form-group"><label className="form-label">القضية</label>
              <select className="form-control" value={form.case} onChange={e => setForm(f=>({...f,case:e.target.value}))}>
                <option value="">— غير مرتبط بقضية</option>
                {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber}/{c.year} - {c.client?.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">الوصف</label>
            <input className="form-control" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="وصف مختصر..." />
          </div>
          <div className="form-group"><label className="form-label">📎 إيصال</label>
            <input type="file" className="form-control" accept=".pdf,image/*" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'⏳...':'💾 تسجيل'}</button>
        </div>
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="حذف المصروف" message="هل تريد حذف هذا المصروف؟" confirmText="حذف" />
    </div>
  );
}

// ── FeesPage ───────────────────────────────────────────
export function FeesPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [payForm, setPayForm] = useState({ amount:'', date: new Date().toISOString().slice(0,10), method:'نقدي', notes:'' });
  const [saving, setSaving] = useState(false);
  const [clients, setClients] = useState([]);

  useEffect(() => {
    setLoading(true);
    feesAPI.getAll().then(d => setData(Array.isArray(d) ? d : DEMO_FEES)).catch(() => setData(DEMO_FEES)).finally(() => setLoading(false));
    clientsAPI.getAll({ limit:100 }).then(d => setClients(d.clients || [])).catch(() => {});
  }, []);

  const totals = data.reduce((acc, c) => ({
    total: acc.total + (c.totalFees || 0),
    paid: acc.paid + (c.paidFees || 0),
    remaining: acc.remaining + ((c.totalFees || 0) - (c.paidFees || 0))
  }), { total:0, paid:0, remaining:0 });

  const openPayment = (c) => { setSelectedCase(c); setPayForm({ amount:'', date: new Date().toISOString().slice(0,10), method:'نقدي', notes:'' }); setPayModalOpen(true); };

  const handlePayment = async () => {
    if (!payForm.amount) return toast.error('أدخل المبلغ');
    setSaving(true);
    try {
      await paymentsAPI.create({ case: selectedCase._id, client: selectedCase.client?._id, amount: Number(payForm.amount), date: payForm.date, method: payForm.method, notes: payForm.notes });
      toast.success(`✅ تم تسجيل دفعة ${Number(payForm.amount).toLocaleString()} جنيه`);
      setPayModalOpen(false);
      feesAPI.getAll().then(d => setData(Array.isArray(d) ? d : DEMO_FEES)).catch(() => {});
    } catch { } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="الأتعاب والمدفوعات" subtitle="تتبع وإدارة أتعاب القضايا">
        <button className="btn btn-primary" onClick={() => setPayModalOpen(true)}>+ تسجيل دفعة</button>
      </PageHeader>

      <div className="stats-grid stats-grid-4" style={{ marginBottom:'20px' }}>
        <StatCard label="إجمالي الأتعاب" value={`${Math.round(totals.total/1000)}K ج`} color="green" />
        <StatCard label="المحصّل" value={`${Math.round(totals.paid/1000)}K ج`} color="blue" />
        <StatCard label="المتبقي" value={`${Math.round(totals.remaining/1000)}K ج`} color="red" />
        <StatCard label="نسبة التحصيل" value={`${totals.total > 0 ? Math.round((totals.paid/totals.total)*100) : 0}%`} />
      </div>

      <div className="card">
        {loading ? <Spinner /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>العميل</th><th>القضية</th><th>إجمالي الأتعاب</th><th>المحصّل</th><th>المتبقي</th><th>نسبة السداد</th><th>إجراءات</th></tr></thead>
              <tbody>
                {data.map((c, i) => {
                  const remaining = (c.totalFees || 0) - (c.paidFees || 0);
                  return (
                    <tr key={c._id || i}>
                      <td style={{ fontWeight:'700' }}>{c.client?.name || c.clientName}</td>
                      <td><span className="code-badge">{c.caseNumber}/{c.year}</span></td>
                      <td style={{ fontWeight:'600' }}>{(c.totalFees || 0).toLocaleString()} ج</td>
                      <td style={{ fontWeight:'700', color:'#22C55E' }}>{(c.paidFees || 0).toLocaleString()} ج</td>
                      <td style={{ fontWeight:'700', color: remaining > 0 ? '#EF4444' : '#22C55E' }}>{remaining.toLocaleString()} ج</td>
                      <td style={{ minWidth:'160px' }}><ProgressBar value={c.paidFees || 0} max={c.totalFees || 1} /></td>
                      <td>
                        <button className="btn btn-primary btn-sm" onClick={() => openPayment(c)} disabled={remaining <= 0}>💳 دفعة</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={payModalOpen} onClose={() => { setPayModalOpen(false); setSelectedCase(null); }} title="تسجيل دفعة جديدة" icon="💳">
        <div className="modal-body">
          {selectedCase && (
            <div style={{ background:'var(--gold-bg)', border:'1px solid var(--gold-light)', borderRadius:'8px', padding:'12px', marginBottom:'16px' }}>
              <div style={{ fontSize:'12px', color:'var(--gold-dark)', fontWeight:'700' }}>القضية: {selectedCase.caseNumber}/{selectedCase.year} - {selectedCase.client?.name}</div>
              <div style={{ fontSize:'11.5px', color:'#888', marginTop:'4px' }}>
                المتبقي: <strong style={{ color:'#EF4444' }}>{((selectedCase.totalFees||0)-(selectedCase.paidFees||0)).toLocaleString()} جنيه</strong>
              </div>
            </div>
          )}
          {!selectedCase && (
            <div className="form-group"><label className="form-label">العميل/القضية</label>
              <select className="form-control"><option>اختر القضية</option>{data.map(c => <option key={c._id}>{c.client?.name} - {c.caseNumber}/{c.year}</option>)}</select>
            </div>
          )}
          <div className="form-row">
            <div className="form-group"><label className="form-label">المبلغ (جنيه) <span className="required">*</span></label>
              <input type="number" className="form-control" value={payForm.amount} onChange={e => setPayForm(f=>({...f,amount:e.target.value}))} placeholder="0" min="0" autoFocus />
            </div>
            <div className="form-group"><label className="form-label">تاريخ الدفع <span className="required">*</span></label>
              <input type="date" className="form-control" value={payForm.date} onChange={e => setPayForm(f=>({...f,date:e.target.value}))} />
            </div>
          </div>
          <div className="form-group"><label className="form-label">طريقة الدفع</label>
            <select className="form-control" value={payForm.method} onChange={e => setPayForm(f=>({...f,method:e.target.value}))}>
              {['نقدي','تحويل بنكي','شيك','محفظة إلكترونية'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">ملاحظات</label>
            <input className="form-control" value={payForm.notes} onChange={e => setPayForm(f=>({...f,notes:e.target.value}))} placeholder="اختياري..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => { setPayModalOpen(false); setSelectedCase(null); }}>إلغاء</button>
          <button className="btn btn-primary" onClick={handlePayment} disabled={saving}>{saving?'⏳...':'✅ تسجيل الدفعة'}</button>
        </div>
      </Modal>
    </div>
  );
}

// ── ReportsPage ────────────────────────────────────────
export function ReportsPage() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    reportsAPI.getSummary().then(d => setSummary(d)).catch(() => {});
  }, []);

  const pieColors = ['#22C55E','#F59E0B','#EF4444','#9CA3AF','#22C55E','#DC2626'];

  return (
    <div>
      <PageHeader title="التقارير والإحصائيات" subtitle="تقارير شاملة لأداء المكتب" />

      {/* Report cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'14px', marginBottom:'24px' }}>
        {[
          { icon:'👥', title:'تقرير العملاء', desc:'قائمة بجميع العملاء وبياناتهم' },
          { icon:'📁', title:'تقرير القضايا', desc:'إحصائيات وحالات القضايا' },
          { icon:'💰', title:'تقرير الأتعاب', desc:'المحصّل والمتبقي لكل عميل' },
          { icon:'💸', title:'تقرير المصاريف', desc:'كشف تفصيلي بالمصاريف' },
          { icon:'📅', title:'تقرير الجلسات', desc:'جدول جميع الجلسات' },
          { icon:'✅', title:'تقرير المهام', desc:'إحصائيات إنجاز المهام' },
        ].map(r => (
          <div key={r.title} className="card" style={{ padding:'20px', cursor:'pointer', transition:'transform 0.1s' }}
            onClick={() => toast.success(`📄 جارٍ إعداد ${r.title}...`)}
            onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}>
            <div style={{ fontSize:'32px', marginBottom:'10px' }}>{r.icon}</div>
            <div style={{ fontWeight:'700', color:'var(--navy)', marginBottom:'4px' }}>{r.title}</div>
            <div style={{ fontSize:'12px', color:'#888', marginBottom:'14px' }}>{r.desc}</div>
            <button className="btn btn-primary btn-sm" style={{ width:'100%', justifyContent:'center' }}>📥 تصدير PDF</button>
          </div>
        ))}
      </div>

      {/* Financial summary */}
      <div className="two-col" style={{ marginBottom:'20px' }}>
        <div className="card">
          <div className="card-header"><div className="card-title">📊 توزيع حالات القضايا</div></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={summary?.cases || DEMO_REPORT_CASES} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={75} paddingAngle={3}>
                  {(summary?.cases || DEMO_REPORT_CASES).map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize:'12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">💵 الملخص المالي</div></div>
          <div className="card-body">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              {[
                { label:'إجمالي الأتعاب', value:'184,000', color:'var(--navy)' },
                { label:'المحصّل', value:'126,000', color:'#22C55E' },
                { label:'المتبقي', value:'58,000', color:'#EF4444' },
                { label:'إجمالي المصاريف', value:'23,400', color:'#F59E0B' },
                { label:'صافي الربح', value:'102,600', color:'#22C55E' },
                { label:'نسبة التحصيل', value:'68%', color:'#3B82F6' },
              ].map(item => (
                <div key={item.label} style={{ background:'#F8F5EF', borderRadius:'8px', padding:'12px', textAlign:'center' }}>
                  <div style={{ fontSize:'11px', color:'#888', marginBottom:'4px' }}>{item.label}</div>
                  <div style={{ fontSize:'17px', fontWeight:'800', color: item.color }}>{item.value} {item.value.includes('%') ? '' : 'ج'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── SettingsPage ───────────────────────────────────────
export function SettingsPage() {
  const { user } = useAuth();
  const [officeForm, setOfficeForm] = useState({ name:'مكتب المستشار حسين الوشاحي', address:'الزقازيق، الشرقية، مصر', phone:'01234567890', email:'info@alwishahi.law' });
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });

  const handleSaveOffice = () => toast.success('✅ تم حفظ بيانات المكتب');
  const handleChangePw = () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) return toast.error('أدخل جميع الحقول');
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('كلمتا المرور غير متطابقتين');
    if (pwForm.newPassword.length < 6) return toast.error('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
    toast.success('✅ تم تغيير كلمة المرور');
    setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' });
  };

  return (
    <div>
      <PageHeader title="الإعدادات" subtitle="ضبط إعدادات النظام والمكتب" />

      <div className="two-col">
        <div>
          {/* Office info */}
          <div className="card" style={{ marginBottom:'16px' }}>
            <div className="card-header"><div className="card-title">🏢 معلومات المكتب</div></div>
            <div className="card-body">
              <div className="form-group"><label className="form-label">اسم المكتب</label><input className="form-control" value={officeForm.name} onChange={e => setOfficeForm(f=>({...f,name:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">العنوان</label><input className="form-control" value={officeForm.address} onChange={e => setOfficeForm(f=>({...f,address:e.target.value}))} /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">الهاتف</label><input className="form-control" dir="ltr" value={officeForm.phone} onChange={e => setOfficeForm(f=>({...f,phone:e.target.value}))} /></div>
                <div className="form-group"><label className="form-label">البريد الإلكتروني</label><input className="form-control" dir="ltr" value={officeForm.email} onChange={e => setOfficeForm(f=>({...f,email:e.target.value}))} /></div>
              </div>
              <button className="btn btn-primary" onClick={handleSaveOffice}>💾 حفظ التغييرات</button>
            </div>
          </div>

          {/* Change password */}
          <div className="card">
            <div className="card-header"><div className="card-title">🔐 تغيير كلمة المرور</div></div>
            <div className="card-body">
              <div className="form-group"><label className="form-label">كلمة المرور الحالية</label><input type="password" className="form-control" value={pwForm.currentPassword} onChange={e => setPwForm(f=>({...f,currentPassword:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">كلمة المرور الجديدة</label><input type="password" className="form-control" value={pwForm.newPassword} onChange={e => setPwForm(f=>({...f,newPassword:e.target.value}))} /></div>
              <div className="form-group"><label className="form-label">تأكيد كلمة المرور</label><input type="password" className="form-control" value={pwForm.confirmPassword} onChange={e => setPwForm(f=>({...f,confirmPassword:e.target.value}))} /></div>
              <button className="btn btn-primary" onClick={handleChangePw}>🔒 تغيير كلمة المرور</button>
            </div>
          </div>
        </div>

        {/* Users & roles */}
        <div>
          <div className="card" style={{ marginBottom:'16px' }}>
            <div className="card-header"><div className="card-title">👥 المستخدمون والصلاحيات</div>
              <button className="btn btn-primary btn-sm" onClick={() => toast('قريباً')}>+ إضافة مستخدم</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>المستخدم</th><th>الدور</th><th>الحالة</th><th></th></tr></thead>
                <tbody>
                  {DEMO_USERS.map((u, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                          <div className="avatar avatar-navy" style={{ width:'28px', height:'28px', fontSize:'11px' }}>{u.name.charAt(0)}</div>
                          <div>
                            <div style={{ fontWeight:'600', fontSize:'13px' }}>{u.name}</div>
                            <div style={{ fontSize:'11px', color:'#888' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`badge ${u.role==='admin'?'badge-danger':u.role==='lawyer'?'badge-info':'badge-gray'}`}>{u.roleLabel}</span></td>
                      <td><span className="badge badge-success">نشط</span></td>
                      <td><button className="btn btn-ghost btn-icon">✏️</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* System info */}
          <div className="card">
            <div className="card-header"><div className="card-title">ℹ️ معلومات النظام</div></div>
            <div className="card-body">
              {[
                { label:'إصدار النظام', value:'v1.0.0' },
                { label:'قاعدة البيانات', value:'MongoDB' },
                { label:'آخر تحديث', value: new Date().toLocaleDateString('ar-EG') },
                { label:'المستخدم الحالي', value: user?.name },
                { label:'الدور', value: user?.role === 'admin' ? 'مدير النظام' : 'مستخدم' },
              ].map(item => (
                <div key={item.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:'1px solid #F5F2EC' }}>
                  <span style={{ fontSize:'13px', color:'#666' }}>{item.label}</span>
                  <span style={{ fontSize:'13px', fontWeight:'600', color:'var(--navy)' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Demo data
const DEMO_EXPENSES = [
  { _id:'1', type:'رسوم قضائية', amount:1200, date: new Date(Date.now()-2*86400000), case:{ caseNumber:'234', year:'2024' }, description:'رسوم تسجيل الدعوى' },
  { _id:'2', type:'مواصلات', amount:350, date: new Date(Date.now()-4*86400000), description:'تنقل للمحكمة' },
  { _id:'3', type:'قرطاسية', amount:180, date: new Date(Date.now()-6*86400000), description:'مستلزمات مكتبية' },
  { _id:'4', type:'خبير', amount:2500, date: new Date(Date.now()-8*86400000), description:'أتعاب خبير مالي' },
];
const DEMO_FEES = [
  { _id:'1', client:{ name:'عمر المنصور' }, caseNumber:'234', year:'2024', totalFees:40000, paidFees:25000 },
  { _id:'2', client:{ name:'سامي الغامدي' }, caseNumber:'891', year:'2024', totalFees:20000, paidFees:18000 },
  { _id:'3', client:{ name:'هناء الشمري' }, caseNumber:'102', year:'2025', totalFees:30000, paidFees:5000 },
  { _id:'4', client:{ name:'خالد التميمي' }, caseNumber:'77', year:'2024', totalFees:15000, paidFees:0 },
];
const DEMO_REPORT_CASES = [
  { _id:'نشطة', count:32 }, { _id:'قيد النظر', count:12 }, { _id:'محجوزة', count:6 }, { _id:'مغلقة', count:8 }
];
const DEMO_USERS = [
  { name:'حسين الوشاحي', email:'admin@alwishahi.law', role:'admin', roleLabel:'مدير' },
  { name:'أحمد محمد', email:'lawyer@alwishahi.law', role:'lawyer', roleLabel:'محامي' },
  { name:'سارة يوسف', email:'sara@alwishahi.law', role:'employee', roleLabel:'موظف' },
];
