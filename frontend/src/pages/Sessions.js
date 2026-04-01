import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionsAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const DECISIONS = ['تأجيل','حجز للحكم','استمرار التحقيق','صدور حكم','انتهاء','أخرى'];
const EMPTY = { case:'', date:'', decision:'تأجيل', nextSessionDate:'', notes:'' };

const fmtDate = d => { try { return format(new Date(d), 'dd/MM/yyyy'); } catch { return '—'; } };

const placeholder = [
  { _id:'1', date: new Date(Date.now()+3*864e5), decision:'تأجيل', nextSessionDate: new Date(Date.now()+17*864e5), case:{ caseNumber:'234', year:2024, court:'جنح الزقازيق', client:{name:'عمر المنصور'} }, notes:'تأجيل لحضور الشهود' },
  { _id:'2', date: new Date(Date.now()+5*864e5), decision:'استمرار التحقيق', case:{ caseNumber:'891', year:2024, court:'ابتدائي الشرقية', client:{name:'سامي الغامدي'} }, notes:'' },
  { _id:'3', date: new Date(Date.now()-5*864e5), decision:'حجز للحكم', case:{ caseNumber:'77', year:2024, court:'تجاري الزقازيق', client:{name:'خالد التميمي'} }, notes:'حُجز للحكم في 30 يوم' },
  { _id:'4', date: new Date(Date.now()-15*864e5), decision:'تأجيل', nextSessionDate: new Date(Date.now()+3*864e5), case:{ caseNumber:'234', year:2024, court:'جنح الزقازيق', client:{name:'عمر المنصور'} }, notes:'' },
];

export default function Sessions() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open:false, data:null });
  const { data: sessions, isLoading } = useQuery({ queryKey:['sessions'], queryFn:() => sessionsAPI.getAll(), placeholderData: placeholder });
  const createMut = useMutation({ mutationFn: sessionsAPI.create, onSuccess:()=>{ qc.invalidateQueries(['sessions']); toast.success('تمت إضافة الجلسة'); setModal({open:false}); } });
  const deleteMut = useMutation({ mutationFn: sessionsAPI.delete, onSuccess:()=>{ qc.invalidateQueries(['sessions']); toast.success('تم الحذف'); } });

  const now = new Date();
  const upcoming = (Array.isArray(sessions) ? sessions : []).filter(s => new Date(s.date) >= now);
  const past = (Array.isArray(sessions) ? sessions : []).filter(s => new Date(s.date) < now);

  return (
    <div>
      <div className="page-header">
        <h1>الجلسات ({Array.isArray(sessions) ? sessions.length : 0})</h1>
        <button className="btn btn-primary" onClick={() => setModal({ open:true, data:{...EMPTY} })}>+ إضافة جلسة</button>
      </div>
      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header"><span className="card-title">📅 الجلسات القادمة</span><span className="badge badge-gold">{upcoming.length}</span></div>
          <div className="card-body" style={{padding:'8px 20px'}}>
            {!upcoming.length ? <div className="empty-state"><div>لا توجد جلسات قادمة</div></div> : upcoming.map(s => (
              <div className="session-card" key={s._id}>
                <div className="session-date-box">
                  <div className="day">{format(new Date(s.date),'dd')}</div>
                  <div className="month">{format(new Date(s.date),'MMM',{locale:ar})}</div>
                </div>
                <div className="session-info" style={{flex:1}}>
                  <div className="case-name">قضية {s.case?.caseNumber}/{s.case?.year} - {s.case?.client?.name}</div>
                  <div className="court-name">{s.case?.court}</div>
                </div>
                <button className="btn-icon" onClick={() => window.confirm('حذف الجلسة؟') && deleteMut.mutate(s._id)}>🗑️</button>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">📋 آخر الجلسات</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>التاريخ</th><th>القضية</th><th>القرار</th><th>الجلسة القادمة</th></tr></thead>
              <tbody>
                {past.map(s => (
                  <tr key={s._id}>
                    <td>{fmtDate(s.date)}</td>
                    <td>{s.case?.caseNumber}/{s.case?.year}</td>
                    <td><Badge value={s.decision} variant="warning"/></td>
                    <td>{s.nextSessionDate ? fmtDate(s.nextSessionDate) : <span className="text-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Modal open={modal.open} onClose={() => setModal({open:false})} title="إضافة جلسة جديدة"
        footer={<><button className="btn btn-secondary" onClick={()=>setModal({open:false})}>إلغاء</button><button className="btn btn-primary" onClick={()=>createMut.mutate(modal.data)}>حفظ الجلسة</button></>}>
        {modal.data && (
          <>
            <div className="form-row">
              <div className="form-group"><label className="form-label">القضية</label>
                <select className="form-control" value={modal.data.case} onChange={e=>setModal(m=>({...m,data:{...m.data,case:e.target.value}}))}>
                  <option value="">اختر القضية</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">تاريخ الجلسة</label>
                <input type="date" className="form-control" value={modal.data.date} onChange={e=>setModal(m=>({...m,data:{...m.data,date:e.target.value}}))} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">القرار</label>
                <select className="form-control" value={modal.data.decision} onChange={e=>setModal(m=>({...m,data:{...m.data,decision:e.target.value}}))}>
                  {DECISIONS.map(d=><option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">الجلسة القادمة</label>
                <input type="date" className="form-control" value={modal.data.nextSessionDate} onChange={e=>setModal(m=>({...m,data:{...m.data,nextSessionDate:e.target.value}}))} />
              </div>
            </div>
            <div className="form-group"><label className="form-label">ملاحظات</label>
              <textarea className="form-control" rows={3} value={modal.data.notes} onChange={e=>setModal(m=>({...m,data:{...m.data,notes:e.target.value}}))} placeholder="ملاحظات الجلسة..." />
            </div>
            <div className="form-group"><label className="form-label">رفع مستندات</label>
              <input type="file" className="form-control" multiple accept=".pdf,image/*" />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
