import React, { useState, useEffect } from 'react';
import { tasksAPI, employeesAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, PageHeader } from '../components/ui';
import toast from 'react-hot-toast';

const PRIORITIES = { high: { label:'عالية', color:'#EF4444', bg:'#FEF2F2' }, medium: { label:'متوسطة', color:'#F59E0B', bg:'#FFFBEB' }, low: { label:'منخفضة', color:'#22C55E', bg:'#F0FDF4' } };
const STATUSES = [
  { key:'pending', label:'معلقة', icon:'⏳', color:'#EF4444' },
  { key:'inprogress', label:'جارية', icon:'🔄', color:'#F59E0B' },
  { key:'completed', label:'منتهية', icon:'✅', color:'#22C55E' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState({ pending:[], inprogress:[], completed:[] });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:'', description:'', assignedTo:'', priority:'medium', status:'pending', dueDate:'' });
  const [saving, setSaving] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await tasksAPI.getAll();
      const all = data.data || DEMO_TASKS;
      setTasks({
        pending: all.filter(t => t.status === 'pending'),
        inprogress: all.filter(t => t.status === 'inprogress'),
        completed: all.filter(t => t.status === 'completed'),
      });
    } catch {
      setTasks({ pending: DEMO_TASKS.filter(t=>t.status==='pending'), inprogress: DEMO_TASKS.filter(t=>t.status==='inprogress'), completed: DEMO_TASKS.filter(t=>t.status==='completed') });
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);
  useEffect(() => {
    employeesAPI.getAll().then(d => setEmployees(d.data || DEMO_EMPS)).catch(() => setEmployees(DEMO_EMPS));
  }, []);

  const openAdd = () => { setEditing(null); setForm({ title:'', description:'', assignedTo:'', priority:'medium', status:'pending', dueDate:'' }); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm({ title:t.title, description:t.description||'', assignedTo:t.assignedTo?._id||t.assignedTo||'', priority:t.priority, status:t.status, dueDate:t.dueDate ? t.dueDate.slice(0,10) : '' }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('عنوان المهمة إلزامي');
    setSaving(true);
    try {
      if (editing) { await tasksAPI.update(editing._id, form); toast.success('✅ تم تحديث المهمة'); }
      else { await tasksAPI.create(form); toast.success('✅ تم إضافة المهمة'); }
      setModalOpen(false); fetchTasks();
    } catch { } finally { setSaving(false); }
  };

  const updateStatus = async (task, newStatus) => {
    try {
      await tasksAPI.update(task._id, { status: newStatus });
      if (newStatus === 'completed') toast.success('🎉 تم إتمام المهمة!');
      fetchTasks();
    } catch { toast.error('فشل تحديث الحالة'); }
  };

  const handleDelete = async (id) => {
    try { await tasksAPI.delete(id); toast.success('تم حذف المهمة'); fetchTasks(); } catch { }
  };

  return (
    <div>
      <PageHeader title="المهام" subtitle="نظام إدارة المهام - لوحة كانبان">
        <button className="btn btn-primary" onClick={openAdd}>+ إضافة مهمة</button>
      </PageHeader>

      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginBottom:'20px' }}>
        {STATUSES.map(s => (
          <div key={s.key} style={{ background:'white', borderRadius:'9px', padding:'14px 18px', border:'1px solid #EEE', borderTop:`3px solid ${s.color}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontSize:'11.5px', color:'#888' }}>{s.icon} {s.label}</div>
              <div style={{ fontSize:'22px', fontWeight:'800', color:'var(--navy)' }}>{tasks[s.key]?.length || 0}</div>
            </div>
            <div style={{ fontSize:'32px', opacity:0.15 }}>{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Kanban board */}
      {loading ? <Spinner /> : (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'16px' }}>
          {STATUSES.map(col => (
            <div key={col.key}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'12px', padding:'10px 14px', background:'white', borderRadius:'8px', border:'1px solid #EEE', borderTop:`3px solid ${col.color}` }}>
                <span style={{ fontSize:'16px' }}>{col.icon}</span>
                <span style={{ fontWeight:'700', fontSize:'13.5px', color:'var(--navy)' }}>{col.label}</span>
                <span style={{ marginRight:'auto', background:col.color, color:'white', fontSize:'11px', fontWeight:'700', padding:'2px 8px', borderRadius:'10px' }}>
                  {tasks[col.key]?.length || 0}
                </span>
              </div>
              <div className="kanban-col">
                {tasks[col.key]?.length === 0 && (
                  <div style={{ textAlign:'center', padding:'28px 16px', background:'white', borderRadius:'9px', border:'1px dashed #DDD', color:'#CCC', fontSize:'13px' }}>
                    لا توجد مهام
                  </div>
                )}
                {tasks[col.key]?.map(task => {
                  const p = PRIORITIES[task.priority] || PRIORITIES.medium;
                  return (
                    <div key={task._id || task.title} className={`task-card ${task.priority}`}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
                        <div style={{ fontWeight:'700', fontSize:'13px', color:'var(--navy)', flex:1, lineHeight:'1.4' }}>{task.title}</div>
                        <div style={{ display:'flex', gap:'2px', marginRight:'8px' }}>
                          <button className="btn btn-ghost btn-icon" style={{ width:'26px', height:'26px', fontSize:'12px' }} onClick={() => openEdit(task)}>✏️</button>
                          <button className="btn btn-ghost btn-icon" style={{ width:'26px', height:'26px', fontSize:'12px' }} onClick={() => setDeleteId(task._id)}>🗑️</button>
                        </div>
                      </div>
                      {task.description && <div style={{ fontSize:'11.5px', color:'#666', marginBottom:'8px', lineHeight:'1.5' }}>{task.description}</div>}
                      <div style={{ display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center' }}>
                        <span style={{ background:p.bg, color:p.color, fontSize:'10.5px', fontWeight:'700', padding:'2px 8px', borderRadius:'10px', border:`1px solid ${p.color}33` }}>{p.label}</span>
                        {task.assignedTo?.name && <span className="badge badge-gray" style={{ fontSize:'10.5px' }}>👤 {task.assignedTo.name || task.empName}</span>}
                        {task.dueDate && <span style={{ fontSize:'10.5px', color:'#888', marginRight:'auto' }}>📅 {new Date(task.dueDate).toLocaleDateString('ar-EG')}</span>}
                      </div>
                      {/* Status changer */}
                      {col.key !== 'completed' && (
                        <button
                          style={{ marginTop:'10px', width:'100%', padding:'5px', background:'transparent', border:'1px dashed #DDD', borderRadius:'6px', fontSize:'11.5px', color:'#888', cursor:'pointer', fontFamily:'inherit' }}
                          onClick={() => updateStatus(task, col.key === 'pending' ? 'inprogress' : 'completed')}
                        >
                          {col.key === 'pending' ? '▶ بدء التنفيذ' : '✓ إتمام المهمة'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل المهمة' : 'إضافة مهمة جديدة'} icon="✅">
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">عنوان المهمة <span className="required">*</span></label>
            <input className="form-control" value={form.title} onChange={e => setForm(f => ({...f, title:e.target.value}))} placeholder="وصف قصير للمهمة" autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">التفاصيل</label>
            <textarea className="form-control" value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))} rows={3} placeholder="شرح تفصيلي للمهمة..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الموظف المسؤول</label>
              <select className="form-control" value={form.assignedTo} onChange={e => setForm(f => ({...f, assignedTo:e.target.value}))}>
                <option value="">اختر موظفاً</option>
                {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">الأولوية</label>
              <select className="form-control" value={form.priority} onChange={e => setForm(f => ({...f, priority:e.target.value}))}>
                <option value="high">🔴 عالية</option>
                <option value="medium">🟡 متوسطة</option>
                <option value="low">🟢 منخفضة</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الحالة</label>
              <select className="form-control" value={form.status} onChange={e => setForm(f => ({...f, status:e.target.value}))}>
                <option value="pending">⏳ معلقة</option>
                <option value="inprogress">🔄 جارية</option>
                <option value="completed">✅ منتهية</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">تاريخ الاستحقاق</label>
              <input type="date" className="form-control" value={form.dueDate} onChange={e => setForm(f => ({...f, dueDate:e.target.value}))} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '⏳...' : editing ? '💾 حفظ' : '✅ إضافة'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="حذف المهمة" message="هل تريد حذف هذه المهمة؟" confirmText="حذف" />
    </div>
  );
}

const DEMO_TASKS = [
  { _id:'t1', title:'مراجعة عقد شركة النور', description:'مراجعة بنود العقد وتحديد الثغرات القانونية', assignedTo:{ name:'أحمد محمد' }, priority:'high', status:'pending', dueDate: new Date(Date.now()+2*86400000) },
  { _id:'t2', title:'إعداد مذكرة دفاع قضية 234', assignedTo:{ name:'أحمد محمد' }, priority:'high', status:'inprogress', dueDate: new Date(Date.now()+4*86400000) },
  { _id:'t3', title:'تجديد توكيل خالد التميمي', assignedTo:{ name:'سارة يوسف' }, priority:'medium', status:'pending', dueDate: new Date(Date.now()+7*86400000) },
  { _id:'t4', title:'تسجيل القضية 102 في المحكمة', assignedTo:{ name:'أحمد محمد' }, priority:'medium', status:'inprogress' },
  { _id:'t5', title:'أرشفة ملفات 2023', assignedTo:{ name:'محمود علي' }, priority:'low', status:'completed' },
  { _id:'t6', title:'متابعة رد الخصم في قضية 891', assignedTo:{ name:'أحمد محمد' }, priority:'medium', status:'completed' },
];
const DEMO_EMPS = [{ _id:'e1', name:'أحمد محمد' }, { _id:'e2', name:'سارة يوسف' }, { _id:'e3', name:'محمود علي' }];
