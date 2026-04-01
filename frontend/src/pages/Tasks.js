import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const EMPTY = { title:'', description:'', assignedTo:'', priority:'medium', status:'pending', dueDate:'' };
const PRIORITY_LABELS = { high:'عالية', medium:'متوسطة', low:'منخفضة' };
const PRIORITY_COLORS = { high:'var(--danger)', medium:'#F39C12', low:'var(--success)' };

const placeholder = [
  { _id:'1', title:'مراجعة عقد شركة النور', description:'مراجعة بنود العقد وتحديد الثغرات', assignedTo:{name:'أحمد محمد'}, priority:'high', status:'pending', dueDate: new Date(Date.now()+2*864e5) },
  { _id:'2', title:'إعداد مذكرة دفاع قضية 234', assignedTo:{name:'أحمد محمد'}, priority:'high', status:'inprogress' },
  { _id:'3', title:'تجديد توكيل خالد التميمي', assignedTo:{name:'سارة يوسف'}, priority:'medium', status:'pending' },
  { _id:'4', title:'تسجيل القضية 102', assignedTo:{name:'أحمد محمد'}, priority:'medium', status:'inprogress' },
  { _id:'5', title:'أرشفة ملفات 2023', assignedTo:{name:'محمود علي'}, priority:'low', status:'completed' },
  { _id:'6', title:'إعداد تقرير نهاية الشهر', assignedTo:{name:'سارة يوسف'}, priority:'medium', status:'completed' },
];

export default function Tasks() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open:false, data:null });

  const { data: tasks } = useQuery({ queryKey:['tasks'], queryFn:()=>tasksAPI.getAll(), placeholderData: { data: placeholder } });
  const allTasks = tasks?.data || [];

  const createMut = useMutation({ mutationFn:tasksAPI.create, onSuccess:()=>{ qc.invalidateQueries(['tasks']); toast.success('تمت إضافة المهمة'); setModal({open:false}); } });
  const updateMut = useMutation({ mutationFn:({id,data})=>tasksAPI.update(id,data), onSuccess:()=>{ qc.invalidateQueries(['tasks']); toast.success('تم التحديث'); } });
  const deleteMut = useMutation({ mutationFn:tasksAPI.delete, onSuccess:()=>{ qc.invalidateQueries(['tasks']); toast.success('تم الحذف'); } });

  const byStatus = s => allTasks.filter(t => t.status === s);

  const TaskCard = ({ task }) => (
    <div className="task-card">
      <div className="task-priority-bar" style={{ background: PRIORITY_COLORS[task.priority] }}/>
      <div className="task-info">
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          {task.assignedTo?.name && `👤 ${task.assignedTo.name}`}
          {task.dueDate && ` • 📅 ${new Date(task.dueDate).toLocaleDateString('ar-EG')}`}
        </div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:'4px',alignItems:'flex-end'}}>
        <span style={{fontSize:'11px',fontWeight:'600',color:PRIORITY_COLORS[task.priority]}}>{PRIORITY_LABELS[task.priority]}</span>
        <div style={{display:'flex',gap:'3px'}}>
          {task.status !== 'completed' && (
            <button className="btn-icon" title="إتمام" onClick={() => updateMut.mutate({ id:task._id, data:{ status: task.status === 'pending' ? 'inprogress' : 'completed' } })}>
              {task.status === 'pending' ? '▶️' : '✅'}
            </button>
          )}
          <button className="btn-icon" onClick={() => window.confirm('حذف؟') && deleteMut.mutate(task._id)}>🗑️</button>
        </div>
      </div>
    </div>
  );

  const ColHeader = ({ label, count, color }) => (
    <div className="col-header" style={{ background: color + '22', color, marginBottom:'12px', padding:'8px 12px', borderRadius:'6px', display:'flex', justifyContent:'space-between' }}>
      <span style={{fontWeight:700,fontSize:'13px'}}>{label}</span>
      <span style={{fontSize:'12px',fontWeight:'700'}}>{count}</span>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>إدارة المهام ({allTasks.length})</h1>
        <button className="btn btn-primary" onClick={() => setModal({ open:true, data:{...EMPTY} })}>+ إضافة مهمة</button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(3,1fr)',marginBottom:'20px'}}>
        <div className="stat-card danger"><div className="stat-label">معلقة</div><div className="stat-value">{byStatus('pending').length}</div></div>
        <div className="stat-card info"><div className="stat-label">جارية</div><div className="stat-value">{byStatus('inprogress').length}</div></div>
        <div className="stat-card success"><div className="stat-label">منتهية</div><div className="stat-value">{byStatus('completed').length}</div></div>
      </div>

      {/* Kanban */}
      <div className="kanban-grid">
        <div>
          <ColHeader label="⏳ معلقة" count={byStatus('pending').length} color="var(--danger)" />
          {byStatus('pending').map(t => <TaskCard key={t._id} task={t}/>)}
          {!byStatus('pending').length && <div className="empty-state" style={{padding:'24px'}}><div>لا توجد مهام معلقة</div></div>}
        </div>
        <div>
          <ColHeader label="🔄 جارية" count={byStatus('inprogress').length} color="#F39C12" />
          {byStatus('inprogress').map(t => <TaskCard key={t._id} task={t}/>)}
          {!byStatus('inprogress').length && <div className="empty-state" style={{padding:'24px'}}><div>لا توجد مهام جارية</div></div>}
        </div>
        <div>
          <ColHeader label="✅ منتهية" count={byStatus('completed').length} color="var(--success)" />
          {byStatus('completed').map(t => <TaskCard key={t._id} task={t}/>)}
          {!byStatus('completed').length && <div className="empty-state" style={{padding:'24px'}}><div>لا توجد مهام منتهية</div></div>}
        </div>
      </div>

      <Modal open={modal.open} onClose={()=>setModal({open:false})} title="إضافة مهمة جديدة"
        footer={<><button className="btn btn-secondary" onClick={()=>setModal({open:false})}>إلغاء</button><button className="btn btn-primary" onClick={()=>createMut.mutate(modal.data)}>حفظ المهمة</button></>}>
        {modal.data && (
          <>
            <div className="form-group"><label className="form-label">عنوان المهمة <span className="required">*</span></label>
              <input className="form-control" value={modal.data.title} onChange={e=>setModal(m=>({...m,data:{...m.data,title:e.target.value}}))} placeholder="وصف مختصر للمهمة" /></div>
            <div className="form-group"><label className="form-label">التفاصيل</label>
              <textarea className="form-control" rows={3} value={modal.data.description} onChange={e=>setModal(m=>({...m,data:{...m.data,description:e.target.value}}))} placeholder="شرح المهمة بالتفصيل..." /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">الأولوية</label>
                <select className="form-control" value={modal.data.priority} onChange={e=>setModal(m=>({...m,data:{...m.data,priority:e.target.value}}))}>
                  <option value="high">🔴 عالية</option><option value="medium">🟡 متوسطة</option><option value="low">🟢 منخفضة</option></select></div>
              <div className="form-group"><label className="form-label">تاريخ الاستحقاق</label>
                <input type="date" className="form-control" value={modal.data.dueDate} onChange={e=>setModal(m=>({...m,data:{...m.data,dueDate:e.target.value}}))} /></div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
