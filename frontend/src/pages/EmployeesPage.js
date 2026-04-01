import React, { useState, useEffect } from 'react';
import { employeesAPI, attendanceAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, EmptyState, PageHeader } from '../components/ui';
import toast from 'react-hot-toast';

const JOBS = ['محامي','سكرتير','محاسب','مساعد قانوني','أخرى'];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('list'); // list | attendance
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name:'', phone:'', email:'', job:'محامي', salary:'' });
  const [saving, setSaving] = useState(false);
  const [attendance, setAttendance] = useState(DEMO_ATTENDANCE);
  const [selectedEmp, setSelectedEmp] = useState('');

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const d = await employeesAPI.getAll();
      setEmployees(d.data || DEMO_EMPLOYEES);
    } catch { setEmployees(DEMO_EMPLOYEES); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name:'', phone:'', email:'', job:'محامي', salary:'' }); setModalOpen(true); };
  const openEdit = (e) => { setEditing(e); setForm({ name:e.name, phone:e.phone, email:e.email||'', job:e.job, salary:String(e.salary||'') }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name || !form.phone) return toast.error('الاسم والهاتف إلزاميان');
    setSaving(true);
    try {
      if (editing) { await employeesAPI.update(editing._id, form); toast.success('✅ تم تحديث بيانات الموظف'); }
      else { await employeesAPI.create(form); toast.success('✅ تم إضافة الموظف'); }
      setModalOpen(false); fetchEmployees();
    } catch { } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await employeesAPI.delete(id); toast.success('تم حذف الموظف'); fetchEmployees(); } catch { }
  };

  const handleCheckIn = () => {
    if (!selectedEmp) return toast.error('اختر الموظف أولاً');
    const emp = employees.find(e => e._id === selectedEmp || e.name === selectedEmp);
    const now = new Date();
    setAttendance(prev => {
      const existing = prev.findIndex(a => a.empName === (emp?.name || selectedEmp) && new Date(a.date).toDateString() === now.toDateString());
      if (existing >= 0) { toast('الموظف مسجل حضور مسبقاً'); return prev; }
      toast.success(`✅ تم تسجيل حضور ${emp?.name || selectedEmp} الساعة ${now.toLocaleTimeString('ar-EG')}`);
      return [{ empName: emp?.name || selectedEmp, date: now, checkIn: now, checkOut: null, status:'حاضر' }, ...prev];
    });
  };

  const handleCheckOut = (empName) => {
    const now = new Date();
    setAttendance(prev => prev.map(a => a.empName === empName && !a.checkOut ? { ...a, checkOut: now } : a));
    toast.success(`✅ تم تسجيل انصراف ${empName}`);
  };

  return (
    <div>
      <PageHeader title="الموظفون" subtitle={`${employees.length} موظفين`}>
        <button className="btn btn-primary" onClick={openAdd}>+ إضافة موظف</button>
      </PageHeader>

      <div style={{ display:'flex', gap:'8px', marginBottom:'20px' }}>
        <button className={`btn ${tab==='list'?'btn-primary':'btn-secondary'}`} onClick={() => setTab('list')}>👤 قائمة الموظفين</button>
        <button className={`btn ${tab==='attendance'?'btn-primary':'btn-secondary'}`} onClick={() => setTab('attendance')}>📋 الحضور والانصراف</button>
      </div>

      {tab === 'list' && (
        <div className="card">
          {loading ? <Spinner /> : employees.length === 0 ? <EmptyState icon="👤" message="لا يوجد موظفون" /> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>الاسم</th><th>الوظيفة</th><th>الهاتف</th><th>البريد الإلكتروني</th><th>الراتب</th><th>الحالة</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {employees.map(e => (
                    <tr key={e._id || e.name}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'9px' }}>
                          <div className="avatar avatar-navy" style={{ width:'32px', height:'32px', fontSize:'12px' }}>{e.name?.charAt(0)}</div>
                          <span style={{ fontWeight:'700' }}>{e.name}</span>
                        </div>
                      </td>
                      <td><span className="badge badge-gold">{e.job}</span></td>
                      <td dir="ltr" style={{ textAlign:'right' }}>{e.phone}</td>
                      <td style={{ color:'#888' }}>{e.email || '—'}</td>
                      <td>{e.salary ? `${Number(e.salary).toLocaleString()} ج` : '—'}</td>
                      <td><span className={`badge ${e.isActive !== false ? 'badge-success' : 'badge-gray'}`}>{e.isActive !== false ? 'نشط' : 'موقوف'}</span></td>
                      <td>
                        <div className="table-actions">
                          <button className="btn btn-ghost btn-icon" onClick={() => openEdit(e)}>✏️</button>
                          <button className="btn btn-ghost btn-icon" onClick={() => setDeleteId(e._id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'attendance' && (
        <div>
          {/* Check in/out panel */}
          <div className="card" style={{ marginBottom:'16px' }}>
            <div className="card-header"><div className="card-title">⏱ تسجيل الحضور والانصراف</div></div>
            <div className="card-body">
              <div style={{ display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'flex-end' }}>
                <div style={{ flex:1, minWidth:'200px' }}>
                  <label className="form-label">اختر الموظف</label>
                  <select className="form-control" value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)}>
                    <option value="">اختر...</option>
                    {employees.map(e => <option key={e._id} value={e._id || e.name}>{e.name}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary" onClick={handleCheckIn}>✅ تسجيل حضور</button>
                <button className="btn btn-secondary" onClick={() => {
                  const emp = employees.find(e => e._id === selectedEmp || e.name === selectedEmp);
                  if (emp) handleCheckOut(emp.name);
                  else toast.error('اختر الموظف أولاً');
                }}>🚪 تسجيل انصراف</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><div className="card-title">📋 سجل الحضور اليومي - {new Date().toLocaleDateString('ar-EG', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</div></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>الموظف</th><th>الوظيفة</th><th>وقت الحضور</th><th>وقت الانصراف</th><th>المدة</th><th>الحالة</th><th></th></tr></thead>
                <tbody>
                  {attendance.map((a, i) => {
                    const emp = employees.find(e => e.name === a.empName) || {};
                    const duration = a.checkIn && a.checkOut ? Math.round((new Date(a.checkOut) - new Date(a.checkIn)) / 360000) / 10 : null;
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight:'600' }}>{a.empName}</td>
                        <td>{emp.job || '—'}</td>
                        <td style={{ color:'#22C55E', fontWeight:'600' }}>{a.checkIn ? new Date(a.checkIn).toLocaleTimeString('ar-EG', { hour:'2-digit', minute:'2-digit' }) : '—'}</td>
                        <td style={{ color: a.checkOut ? '#EF4444' : '#888', fontWeight: a.checkOut ? '600' : '400' }}>{a.checkOut ? new Date(a.checkOut).toLocaleTimeString('ar-EG', { hour:'2-digit', minute:'2-digit' }) : '—'}</td>
                        <td>{duration ? `${duration} ساعة` : '—'}</td>
                        <td>
                          <span className={`badge ${a.status==='حاضر'?'badge-success':a.status==='غائب'?'badge-danger':'badge-warning'}`}>{a.status}</span>
                        </td>
                        <td>{!a.checkOut && a.status === 'حاضر' && <button className="btn btn-ghost btn-sm" onClick={() => handleCheckOut(a.empName)}>تسجيل انصراف</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'} icon="👤">
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">الاسم <span className="required">*</span></label><input className="form-control" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="اسم الموظف" /></div>
            <div className="form-group"><label className="form-label">الهاتف <span className="required">*</span></label><input className="form-control" value={form.phone} onChange={e => setForm(f=>({...f,phone:e.target.value}))} placeholder="01XXXXXXXXX" dir="ltr" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">البريد الإلكتروني</label><input className="form-control" type="email" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} placeholder="اختياري" dir="ltr" /></div>
            <div className="form-group"><label className="form-label">الوظيفة <span className="required">*</span></label>
              <select className="form-control" value={form.job} onChange={e => setForm(f=>({...f,job:e.target.value}))}>
                {JOBS.map(j => <option key={j}>{j}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">الراتب (جنيه)</label><input className="form-control" type="number" value={form.salary} onChange={e => setForm(f=>({...f,salary:e.target.value}))} placeholder="اختياري" /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'⏳...':editing?'💾 حفظ':'✅ إضافة'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="حذف الموظف" message="هل أنت متأكد من حذف هذا الموظف؟" confirmText="حذف" />
    </div>
  );
}

const DEMO_EMPLOYEES = [
  { _id:'e1', name:'أحمد محمد', job:'محامي', phone:'01012345678', email:'ahmed@law.com', salary:8000, isActive:true },
  { _id:'e2', name:'سارة يوسف', job:'سكرتير', phone:'01112345678', email:'sara@law.com', salary:4000, isActive:true },
  { _id:'e3', name:'محمود علي', job:'مساعد قانوني', phone:'01212345678', salary:5000, isActive:true },
];
const DEMO_ATTENDANCE = [
  { empName:'أحمد محمد', date: new Date(), checkIn: new Date(new Date().setHours(8,0)), checkOut: new Date(new Date().setHours(16,30)), status:'حاضر' },
  { empName:'سارة يوسف', date: new Date(), checkIn: new Date(new Date().setHours(8,15)), checkOut: null, status:'حاضر' },
  { empName:'محمود علي', date: new Date(), checkIn: null, checkOut: null, status:'غائب' },
];
