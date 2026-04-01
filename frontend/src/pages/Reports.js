import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportsAPI } from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const fmtMoney = n => new Intl.NumberFormat('ar-EG').format(n||0);

const monthlyData = [
  {name:'سبتمبر',fees:28000,expenses:4200},
  {name:'أكتوبر',fees:35000,expenses:5100},
  {name:'نوفمبر',fees:22000,expenses:3800},
  {name:'ديسمبر',fees:41000,expenses:6200},
  {name:'يناير',fees:38000,expenses:4900},
];

const ReportCard = ({ icon, title, desc, onClick }) => (
  <div className="card" style={{cursor:'pointer',transition:'box-shadow 0.15s'}}
    onMouseEnter={e=>e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,0.1)'}
    onMouseLeave={e=>e.currentTarget.style.boxShadow='none'}
    onClick={onClick}>
    <div className="card-body" style={{textAlign:'center',padding:'28px 20px'}}>
      <div style={{fontSize:'40px',marginBottom:'12px'}}>{icon}</div>
      <div style={{fontSize:'15px',fontWeight:'700',color:'var(--navy)',marginBottom:'6px'}}>{title}</div>
      <div style={{fontSize:'12px',color:'var(--text-muted)',marginBottom:'16px'}}>{desc}</div>
      <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={e=>e.stopPropagation()||onClick()}>
        📥 تصدير PDF
      </button>
    </div>
  </div>
);

export default function Reports() {
  const { data: summary } = useQuery({ queryKey:['reports-summary'], queryFn:reportsAPI.getSummary,
    placeholderData:{ cases:[{_id:'نشطة',count:32,fees:130000,paid:90000},{_id:'مغلقة',count:26,fees:54000,paid:36000}], totalClients:47 }});

  const totalFees = summary?.cases?.reduce((s,c)=>s+(c.fees||0),0)||184000;
  const totalPaid = summary?.cases?.reduce((s,c)=>s+(c.paid||0),0)||126000;
  const totalExp  = 23400;

  return (
    <div>
      <div className="page-header"><h1>التقارير والإحصائيات</h1></div>
      <div style={{background:'var(--navy)',borderRadius:'var(--radius)',padding:'20px 24px',marginBottom:'22px',display:'flex',gap:'32px',flexWrap:'wrap',alignItems:'center'}}>
        <div><div style={{fontSize:'11px',color:'rgba(255,255,255,0.5)',marginBottom:'3px'}}>إجمالي الإيرادات</div><div style={{fontSize:'24px',fontWeight:'800',color:'var(--gold)'}}>{fmtMoney(totalPaid)} ج</div></div>
        <div><div style={{fontSize:'11px',color:'rgba(255,255,255,0.5)',marginBottom:'3px'}}>إجمالي المصاريف</div><div style={{fontSize:'24px',fontWeight:'800',color:'#E74C3C'}}>{fmtMoney(totalExp)} ج</div></div>
        <div><div style={{fontSize:'11px',color:'rgba(255,255,255,0.5)',marginBottom:'3px'}}>صافي الربح</div><div style={{fontSize:'24px',fontWeight:'800',color:'#27AE60'}}>{fmtMoney(totalPaid-totalExp)} ج</div></div>
        <div style={{flex:1,minWidth:'200px'}}>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:'11px',color:'rgba(255,255,255,0.5)',marginBottom:'5px'}}><span>نسبة التحصيل</span><span>{totalFees?Math.round(totalPaid/totalFees*100):0}%</span></div>
          <div className="progress-bar"><div className="progress-fill" style={{width:`${totalFees?Math.round(totalPaid/totalFees*100):0}%`}}/></div>
        </div>
      </div>
      <div className="grid-2 mb-6">
        <ReportCard icon="👥" title="تقرير العملاء" desc="قائمة كاملة بجميع العملاء وبياناتهم وقضاياهم" onClick={()=>toast.success('جاري تحضير تقرير العملاء...')} />
        <ReportCard icon="📁" title="تقرير القضايا" desc="إحصائيات وتفاصيل جميع القضايا حسب الحالة والنوع" onClick={()=>toast.success('جاري تحضير تقرير القضايا...')} />
        <ReportCard icon="💰" title="تقرير الأتعاب" desc="تفصيل الأتعاب والمبالغ المحصلة والمتبقية" onClick={()=>toast.success('جاري تحضير تقرير الأتعاب...')} />
        <ReportCard icon="💸" title="تقرير المصاريف" desc="كشف تفصيلي بجميع المصاريف مصنفة حسب النوع" onClick={()=>toast.success('جاري تحضير تقرير المصاريف...')} />
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">📊 الإيرادات والمصاريف الشهرية</span></div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData} barGap={6}>
              <XAxis dataKey="name" tick={{fontSize:12,fontFamily:'Cairo'}} />
              <YAxis tick={{fontSize:11}} tickFormatter={v=>`${v/1000}k`} />
              <Tooltip formatter={(v,n)=>[fmtMoney(v)+' ج', n==='fees'?'أتعاب':'مصاريف']} />
              <Bar dataKey="fees" fill="#C9A84C" radius={[5,5,0,0]} name="أتعاب" />
              <Bar dataKey="expenses" fill="#E8D5A3" radius={[5,5,0,0]} name="مصاريف" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
