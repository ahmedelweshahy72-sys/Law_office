import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feesAPI, paymentsAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';

const fmtMoney = n => new Intl.NumberFormat('ar-EG').format(n||0);
const placeholder = [
  { _id:'1', caseNumber:'234', year:2024, client:{name:'عمر المنصور'}, court:'جنح الزقازيق', totalFees:40000, paidFees:25000, status:'نشطة' },
  { _id:'2', caseNumber:'891', year:2024, client:{name:'سامي الغامدي'}, court:'ابتدائي الشرقية', totalFees:20000, paidFees:18000, status:'قيد النظر' },
  { _id:'3', caseNumber:'77', year:2024, client:{name:'خالد التميمي'}, court:'تجاري الزقازيق', totalFees:15000, paidFees:0, status:'محجوزة' },
  { _id:'4', caseNumber:'102', year:2025, client:{name:'هناء الشمري'}, court:'محكمة الأسرة', totalFees:30000, paidFees:5000, status:'نشطة' },
  { _id:'5', caseNumber:'201', year:2024, client:{name:'نوف السبيعي'}, court:'جنح الزقازيق', totalFees:25000, paidFees:25000, status:'مغلقة' },
];

export default function Fees() {
  const qc = useQueryClient();
  const [payModal, setPayModal] = useState({ open:false, caseId:'', clientName:'' });
  const [payForm, setPayForm] = useState({ amount:'', date: new Date().toISOString().split('T')[0], method:'نقدي', notes:'' });

  const { data: fees } = useQuery({ queryKey:['fees'], queryFn:feesAPI.getAll, placeholderData: placeholder });
  const allFees = Array.isArray(fees) ? fees : placeholder;

  const totalFees = allFees.reduce((s,c)=>s+(c.totalFees||0),0);
  const totalPaid = allFees.reduce((s,c)=>s+(c.paidFees||0),0);
  const totalRem  = totalFees - totalPaid;
  const rate = totalFees ? Math.round(totalPaid/totalFees*100) : 0;

  const payMut = useMutation({ mutationFn:paymentsAPI.create, onSuccess:()=>{ qc.invalidateQueries(['fees']); toast.success('✅ تم تسجيل الدفعة بنجاح!'); setPayModal({open:false}); } });

  const handlePay = () => {
    if (!payForm.amount) return toast.error('أدخل المبلغ');
    payMut.mutate({ case: payModal.caseId, amount: +payForm.amount, ...payForm });
  };

  return (
    <div>
      <div className="page-header"><h1>نظام الأتعاب والمدفوعات</h1></div>
      <div className="stats-grid" style={{gridTemplateColumns:'repeat(4,1fr)',marginBottom:'20px'}}>
        <div className="stat-card success"><div className="stat-label">إجمالي الأتعاب</div><div className="stat-value">{fmtMoney(totalFees)}</div><div className="stat-sub">جنيه مصري</div></div>
        <div className="stat-card info"><div className="stat-label">المحصل</div><div className="stat-value">{fmtMoney(totalPaid)}</div><div className="stat-sub">جنيه مصري</div></div>
        <div className="stat-card danger"><div className="stat-label">المتبقي</div><div className="stat-value">{fmtMoney(totalRem)}</div><div className="stat-sub">جنيه مصري</div></div>
        <div className="stat-card"><div className="stat-label">نسبة التحصيل</div><div className="stat-value">{rate}%</div><div className="stat-sub">من الإجمالي</div></div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>العميل</th><th>القضية</th><th>إجمالي الأتعاب</th><th>المدفوع</th><th>المتبقي</th><th>نسبة السداد</th><th>إجراءات</th></tr></thead>
            <tbody>
              {allFees.map(c=>{
                const rem=(c.totalFees||0)-(c.paidFees||0);
                const pct=c.totalFees?Math.round(c.paidFees/c.totalFees*100):0;
                return (
                  <tr key={c._id}>
                    <td style={{fontWeight:600}}>{c.client?.name}</td>
                    <td>{c.caseNumber}/{c.year}</td>
                    <td style={{fontWeight:600}}>{fmtMoney(c.totalFees)} ج</td>
                    <td style={{color:'var(--success)',fontWeight:700}}>{fmtMoney(c.paidFees)} ج</td>
                    <td style={{color:rem>0?'var(--danger)':'var(--success)',fontWeight:700}}>{fmtMoney(rem)} ج</td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                        <div className="progress-bar" style={{width:'70px'}}><div className="progress-fill" style={{width:`${pct}%`,background:pct>=80?'var(--success)':pct>=40?'var(--gold)':'var(--danger)'}}/></div>
                        <span style={{fontSize:'11px',fontWeight:'700'}}>{pct}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{display:'flex',gap:'4px'}}>
                        <button className="btn btn-sm btn-primary" onClick={()=>setPayModal({open:true,caseId:c._id,clientName:c.client?.name,caseNum:`${c.caseNumber}/${c.year}`})}>💳 دفعة</button>
                        <button className="btn-icon" title="سجل المدفوعات">📋</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={payModal.open} onClose={()=>setPayModal({open:false})} title={`تسجيل دفعة - ${payModal.clientName} (${payModal.caseNum})`}
        footer={<><button className="btn btn-secondary" onClick={()=>setPayModal({open:false})}>إلغاء</button><button className="btn btn-primary" onClick={handlePay}>تسجيل الدفعة</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">المبلغ <span className="required">*</span></label>
            <input type="number" className="form-control" dir="ltr" value={payForm.amount} onChange={e=>setPayForm(p=>({...p,amount:e.target.value}))} placeholder="بالجنيه المصري" /></div>
          <div className="form-group"><label className="form-label">التاريخ</label>
            <input type="date" className="form-control" value={payForm.date} onChange={e=>setPayForm(p=>({...p,date:e.target.value}))} /></div>
        </div>
        <div className="form-group"><label className="form-label">طريقة الدفع</label>
          <select className="form-control" value={payForm.method} onChange={e=>setPayForm(p=>({...p,method:e.target.value}))}>
            {['نقدي','تحويل بنكي','شيك','محفظة إلكترونية'].map(m=><option key={m}>{m}</option>)}</select></div>
        <div className="form-group"><label className="form-label">ملاحظات</label>
          <input className="form-control" value={payForm.notes} onChange={e=>setPayForm(p=>({...p,notes:e.target.value}))} placeholder="اختياري..." /></div>
      </Modal>
    </div>
  );
}
