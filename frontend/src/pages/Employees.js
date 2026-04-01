import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeesAPI, attendanceAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const JOBS = ['محامي','سكرتير','محاسب','مساعد قانوني','أخرى'];
const EMPTY = { name:'', phone:'', email:'', job:'محامي', salary:'' };

const placeholderEmps = [
  { _id:'1', name:'أحمد محمد',  job:'محامي',          phone:'01012345678', email:'ahmed@alwishahi.law', isActive:true },
  { _id:'2', name:'سارة يوسف',  job:'سكرتير',         phone:'01112345678', email:'sara@alwishahi.law',  isActive:true },
  { _id:'3', name:'محمود علي',   job:'مساعد قانوني',  phone:'01212345678', email:'',                   isActive:true },
];

const attendanceToday = [
  { employee:'أحمد محمد',  checkIn:'08:00 ص', checkOut:'04:30 م', duration:'8.5 ساعة', status:'حاضر' },
  { employee:'سارة يوسف',  checkIn:'08:15 ص', checkOut:null, duration:null, status:'حاضر' },
  { employee:'محمود علي',   checkIn:null, checkOut:null, duration:null, status:'غائب' },
];

export default function Employees() {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open:false, data:null });
  const [selEmp, setSelEmp] = useState('');

  const { data: employees } = useQuery({ queryKey:['employees'], queryFn:employeesAPI.getAll, placeholderData:{ data: placeholderEmps } });
  const emps = employees?.data || [];

  const createMut = useMutation({ mutationFn: employeesAPI.create, onSuccess:()=>{ qc.invalidateQueries(['employees']); toast.success('تمت الإضافة'); setModal({open:false}); } });
  const deleteMut = useMutation({ mutationFn: employeesAPI.delete, onSuccess:()=>{ qc.invalidateQueries(['employees']); toast.success('تم الحذف'); } });

  const handleCheckIn  = () => { if (!selEmp) return toast.error('اختر موظفاً أولاً'); toast.success(`✅ تم تسجيل حضور ${selEmp}`); };
  const handleCheckOut = () => { if (!selEmp) return toast.error('اختر موظفاً أولاً'); toast.success(`✅ تم تسجيل انصراف ${selEmp}`); };

  return (
    <div>
      <div className="page-header">
        <h1>الموظفون ({emps.length})</h1>
        <button className="btn btn-primary" onClick={() => setModal({ open:true, data:{...EMPTY} })}>+ إضافة موظف</button>
      </div>

      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header"><span className="card-title">قائمة الموظفين</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>الاسم</th><th>الوظيفة</th><th>الهاتف</th><th>البريد</th><th>إجراءات</th></tr></thead>
              <tbody>
                {emps.map(e => (
                  <tr key={e._id}>
                    <td style={{fontWeight:600}}>{e.name}</td>
                    <td><span className="badge badge-info">{e.job}</span></td>
                    <td dir="ltr">{e.phone}</td>
                    <td>{e.email || <span className="text-muted">—</span>}</td>
                    <td>
                      <div style={{display:'flex',gap:'4px'}}>
                        <button className="btn-icon">✏️</button>
                        <button className="btn-icon" onClick={()=>window.confirm('حذف؟')&&deleteMut.mutate(e._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="card mb-4">
            <div className="card-header"><span className="card-title">⏱️ تسجيل الحضور والانصراف</span></div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">اختر الموظف</label>
                <select className="form-control" value={selEmp} onChange={e => setSelEmp(e.target.value)}>
                  <option value="">— اختر الموظف —</option>
                  {emps.map(e => <option key={e._id} value={e.name}>{e.name}</option>)}
                </select>
              </div>
              <div style={{display:'flex', gap:'10px'}}>
                <button className="btn btn-success" style={{flex:1}} onClick={handleCheckIn}>✅ تسجيل حضور</button>
                <button className="btn btn-secondary" style={{flex:1}} onClick={handleCheckOut}>🚪 تسجيل انصراف</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">📋 سجل اليوم</span></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>الموظف</th><th>الحضور</th><th>الانصراف</th><th>الحالة</th></tr></thead>
                <tbody>
                  {attendanceToday.map((a,i) => (
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{a.employee}</td>
                      <td>{a.checkIn || <span className="text-muted">—</span>}</td>
                      <td>{a.checkOut || <span className="text-muted">—</span>}</td>
                      <td><Badge value={a.status === 'حاضر' ? 'نشط' : 'غائب'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <Modal open={modal.open} onClose={() => setModal({open:false})} title="إضافة موظف جديد"
        footer={<><button className="btn btn-secondary" onClick={()=>setModal({open:false})}>إلغاء</button><button className="btn btn-primary" onClick={()=>createMut.mutate(modal.data)}>حفظ</button></>}>
        {modal.data && (
          <>
            <div className="form-row">
              <div className="form-group"><label className="form-label">الاسم <span className="required">*</span></label>
                <input className="form-control" value={modal.data.name} onChange={e=>setModal(m=>({...m,data:{...m.data,name:e.target.value}}))} placeholder="اسم الموظف" /></div>
              <div className="form-group"><label className="form-label">الهاتف <span className="required">*</span></label>
                <input className="form-control" dir="ltr" value={modal.data.phone} onChange={e=>setModal(m=>({...m,data:{...m.data,phone:e.target.value}}))} placeholder="01XXXXXXXXX" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">البريد الإلكتروني</label>
                <input className="form-control" dir="ltr" type="email" value={modal.data.email} onChange={e=>setModal(m=>({...m,data:{...m.data,email:e.target.value}}))} placeholder="اختياري" /></div>
              <div className="form-group"><label className="form-label">الوظيفة</label>
                <select className="form-control" value={modal.data.job} onChange={e=>setModal(m=>({...m,data:{...m.data,job:e.target.value}}))}>
                  {JOBS.map(j=><option key={j}>{j}</option>)}</select></div>
            </div>
            <div className="form-group"><label className="form-label">الراتب</label>
              <input className="form-control" type="number" dir="ltr" value={modal.data.salary} onChange={e=>setModal(m=>({...m,data:{...m.data,salary:e.target.value}}))} placeholder="جنيه مصري" /></div>
          </>
        )}
      </Modal>
    </div>
  );
}
