import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { expensesAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const TYPES = ['رسوم قضائية','مواصلات','قرطاسية','خبير','أتعاب مساعد','أخرى'];
const TYPE_VARIANTS = {'رسوم قضائية':'info','مواصلات':'warning','قرطاسية':'gray','خبير':'danger','أتعاب مساعد':'purple','أخرى':'gray'};
const EMPTY = { type:'رسوم قضائية', amount:'', date: new Date().toISOString().split('T')[0], case:'', description:'' };
const fmtMoney = n => new Intl.NumberFormat('ar-EG').format(n||0);

const placeholder = [
  { _id:'1', type:'رسوم قضائية', amount:1200, date:new Date(), case:{caseNumber:'234',year:2024}, description:'رسوم تسجيل الدعوى' },
  { _id:'2', type:'مواصلات', amount:350, date:new Date(), case:{caseNumber:'891',year:2024}, description:'تنقل للمحكمة' },
  { _id:'3', type:'قرطاسية', amount:180, date:new Date(), description:'مستلزمات مكتبية' },
  { _id:'4', type:'خبير', amount:2500, date:new Date(), case:{caseNumber:'77',year:2024}, description:'أتعاب خبير مالي' },
];

export default function Expenses() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({open:false, data:null});
  const { data: expenses } = useQuery({ queryKey:['expenses'], queryFn:()=>expensesAPI.getAll(), placeholderData:{data:placeholder} });
  const allExp = expenses?.data || [];
  const total = allExp.reduce((s,e) => s + (e.amount||0), 0);
  const createMut = useMutation({ mutationFn:expensesAPI.create, onSuccess:()=>{ qc.invalidateQueries(['expenses']); toast.success('تم تسجيل المصروف'); setModal({open:false}); } });
  const deleteMut = useMutation({ mutationFn:expensesAPI.delete, onSuccess:()=>{ qc.invalidateQueries(['expenses']); toast.success('تم الحذف'); } });

  const byType = TYPES.map(t => ({ name:t, total: allExp.filter(e=>e.type===t).reduce((s,e)=>s+e.amount,0) })).filter(t=>t.total>0);

  return (
    <div>
      <div className="page-header">
        <h1>المصاريف</h1>
        <button className="btn btn-primary" onClick={()=>setModal({open:true,data:{...EMPTY}})}>+ تسجيل مصروف</button>
      </div>
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:'20px'}}>
        <div className="stat-card danger"><div className="stat-label">إجمالي المصاريف</div><div className="stat-value">{fmtMoney(total)}</div><div className="stat-sub">جنيه</div></div>
        {byType.slice(0,3).map(t=><div key={t.name} className="stat-card"><div className="stat-label">{t.name}</div><div className="stat-value">{fmtMoney(t.total)}</div><div className="stat-sub">جنيه</div></div>)}
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>التاريخ</th><th>النوع</th><th>القضية</th><th>المبلغ</th><th>الوصف</th><th>إجراءات</th></tr></thead>
            <tbody>
              {allExp.map(e=>(
                <tr key={e._id}>
                  <td>{new Date(e.date).toLocaleDateString('ar-EG')}</td>
                  <td><span className={`badge badge-${TYPE_VARIANTS[e.type]||'gray'}`}>{e.type}</span></td>
                  <td>{e.case ? `${e.case.caseNumber}/${e.case.year}` : <span className="text-muted">—</span>}</td>
                  <td style={{fontWeight:700,color:'var(--danger)'}}>{fmtMoney(e.amount)} ج</td>
                  <td>{e.description || <span className="text-muted">—</span>}</td>
                  <td><div style={{display:'flex',gap:'4px'}}><button className="btn-icon">✏️</button><button className="btn-icon" onClick={()=>window.confirm('حذف؟')&&deleteMut.mutate(e._id)}>🗑️</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={modal.open} onClose={()=>setModal({open:false})} title="تسجيل مصروف جديد"
        footer={<><button className="btn btn-secondary" onClick={()=>setModal({open:false})}>إلغاء</button><button className="btn btn-primary" onClick={()=>createMut.mutate(modal.data)}>حفظ</button></>}>
        {modal.data&&(<>
          <div className="form-row">
            <div className="form-group"><label className="form-label">النوع</label>
              <select className="form-control" value={modal.data.type} onChange={e=>setModal(m=>({...m,data:{...m.data,type:e.target.value}}))}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
            <div className="form-group"><label className="form-label">المبلغ <span className="required">*</span></label>
              <input type="number" className="form-control" dir="ltr" value={modal.data.amount} onChange={e=>setModal(m=>({...m,data:{...m.data,amount:e.target.value}}))} placeholder="بالجنيه" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">التاريخ</label>
              <input type="date" className="form-control" value={modal.data.date} onChange={e=>setModal(m=>({...m,data:{...m.data,date:e.target.value}}))} /></div>
            <div className="form-group"><label className="form-label">القضية</label>
              <select className="form-control"><option value="">— غير مرتبط —</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">الوصف</label>
            <input className="form-control" value={modal.data.description} onChange={e=>setModal(m=>({...m,data:{...m.data,description:e.target.value}}))} placeholder="وصف المصروف..." /></div>
          <div className="form-group"><label className="form-label">رفع إيصال</label>
            <input type="file" className="form-control" accept=".pdf,image/*" /></div>
        </>)}
      </Modal>
    </div>
  );
}
