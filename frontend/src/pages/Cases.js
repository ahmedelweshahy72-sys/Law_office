import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { casesAPI, clientsAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const STATUSES = ['نشطة', 'قيد النظر', 'محجوزة', 'مغلقة', 'مكسوبة', 'مخسورة'];
const TYPES    = ['جنائية', 'مدنية', 'تجارية', 'أسرة', 'عمالية', 'إدارية', 'أخرى'];
const ROLES    = ['مدعي', 'مدعى عليه', 'محكوم عليه', 'مستأنف', 'مستأنف ضده'];

const EMPTY = { caseNumber:'', year: new Date().getFullYear(), role:'مدعي', court:'', caseType:'مدنية', client:'', powerOfAttorneyNum:'', totalFees:0, status:'نشطة', opponent:{ name:'', role:'', address:'', lawyerName:'', lawyerPhone:'' }, notes:'' };

const placeholderCases = [
  { _id:'1', caseNumber:'234', year:2024, role:'مدعي', court:'جنح الزقازيق', caseType:'جنائية', client:{name:'عمر المنصور',code:'CLT-0001'}, status:'نشطة', totalFees:40000, paidFees:25000 },
  { _id:'2', caseNumber:'891', year:2024, role:'مدعى عليه', court:'ابتدائي الشرقية', caseType:'مدنية', client:{name:'سامي الغامدي',code:'CLT-0002'}, status:'قيد النظر', totalFees:20000, paidFees:18000 },
  { _id:'3', caseNumber:'77',  year:2024, role:'مستأنف', court:'تجاري الزقازيق', caseType:'تجارية', client:{name:'خالد التميمي',code:'CLT-0004'}, status:'محجوزة', totalFees:15000, paidFees:0 },
  { _id:'4', caseNumber:'102', year:2025, role:'مدعي', court:'محكمة الأسرة', caseType:'أسرة', client:{name:'هناء الشمري',code:'CLT-0003'}, status:'نشطة', totalFees:30000, paidFees:5000 },
  { _id:'5', caseNumber:'201', year:2024, role:'محكوم عليه', court:'جنح الزقازيق', caseType:'جنائية', client:{name:'نوف السبيعي',code:'CLT-0005'}, status:'مغلقة', totalFees:25000, paidFees:25000 },
];

const fmtMoney = n => new Intl.NumberFormat('ar-EG').format(n || 0);

export default function Cases() {
  const qc = useQueryClient();
  const [search, setSearch]   = useState('');
  const [statusF, setStatusF] = useState('');
  const [typeF, setTypeF]     = useState('');
  const [modal, setModal]     = useState({ open: false, data: null });
  const [detailModal, setDetailModal] = useState({ open: false, caseData: null });

  const { data, isLoading } = useQuery({
    queryKey: ['cases', search, statusF, typeF],
    queryFn: () => casesAPI.getAll({ search, status: statusF, type: typeF }),
    placeholderData: { cases: placeholderCases, total: placeholderCases.length }
  });

  const { data: clientsData } = useQuery({
    queryKey: ['clients-list'],
    queryFn: () => clientsAPI.getAll({ limit: 100 }),
    placeholderData: { clients: [{ _id:'1', name:'عمر المنصور' }, { _id:'2', name:'سامي الغامدي' }, { _id:'3', name:'هناء الشمري' }] }
  });

  const createMut = useMutation({ mutationFn: casesAPI.create, onSuccess: () => { qc.invalidateQueries(['cases']); toast.success('تمت إضافة القضية'); closeModal(); } });
  const updateMut = useMutation({ mutationFn: ({ id, data }) => casesAPI.update(id, data), onSuccess: () => { qc.invalidateQueries(['cases']); toast.success('تم التحديث'); closeModal(); } });
  const deleteMut = useMutation({ mutationFn: casesAPI.delete, onSuccess: () => { qc.invalidateQueries(['cases']); toast.success('تم الحذف'); } });

  const openAdd  = () => setModal({ open: true, data: { ...EMPTY, opponent: { ...EMPTY.opponent } } });
  const openEdit = c => setModal({ open: true, data: { ...c, client: c.client?._id || c.client }, id: c._id });
  const closeModal = () => setModal({ open: false, data: null });

  const set = (key, val) => setModal(m => ({ ...m, data: { ...m.data, [key]: val } }));
  const setOpponent = (key, val) => setModal(m => ({ ...m, data: { ...m.data, opponent: { ...m.data.opponent, [key]: val } } }));

  const handleSave = () => {
    const { id, ...rest } = modal;
    if (id) updateMut.mutate({ id, data: modal.data });
    else createMut.mutate(modal.data);
  };

  const cases = data?.cases || [];

  return (
    <div>
      <div className="page-header">
        <h1>القضايا ({data?.total || 0})</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ إضافة قضية</button>
      </div>

      <div className="search-bar">
        <div className="search-input-wrap" style={{ maxWidth: '300px' }}>
          <input className="form-control" placeholder="بحث برقم القضية أو المحكمة..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: 'auto' }} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">كل الحالات</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="form-control" style={{ width: 'auto' }} value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="">كل الأنواع</option>
          {TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="card">
        {isLoading
          ? <div className="page-loader"><div className="spinner"/></div>
          : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>رقم القضية</th><th>السنة</th><th>الصفة</th><th>العميل</th><th>المحكمة</th><th>النوع</th><th>الأتعاب</th><th>الحالة</th><th>إجراءات</th></tr>
                </thead>
                <tbody>
                  {!cases.length
                    ? <tr><td colSpan={9} style={{ textAlign:'center', padding:'40px', color:'var(--text-muted)' }}>لا توجد قضايا</td></tr>
                    : cases.map(c => {
                      const rem = (c.totalFees || 0) - (c.paidFees || 0);
                      const pct = c.totalFees ? Math.round((c.paidFees / c.totalFees) * 100) : 0;
                      return (
                        <tr key={c._id}>
                          <td style={{ fontWeight: 700, color: 'var(--navy)' }}>{c.caseNumber}</td>
                          <td>{c.year}</td>
                          <td><span className="badge badge-gray">{c.role}</span></td>
                          <td>{c.client?.name || '—'}</td>
                          <td>{c.court}</td>
                          <td><Badge value={c.caseType} variant="info" /></td>
                          <td>
                            <div style={{ fontSize: '12px' }}>
                              <div style={{ color: 'var(--success)', fontWeight: 600 }}>{fmtMoney(c.paidFees)} / {fmtMoney(c.totalFees)} ج</div>
                              <div className="progress-bar" style={{ marginTop: '4px', width: '80px' }}>
                                <div className="progress-fill" style={{ width: `${pct}%`, background: pct >= 80 ? 'var(--success)' : pct >= 40 ? 'var(--gold)' : 'var(--danger)' }} />
                              </div>
                            </div>
                          </td>
                          <td><Badge value={c.status} /></td>
                          <td>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <button className="btn-icon" onClick={() => openEdit(c)} title="تعديل">✏️</button>
                              <button className="btn-icon" onClick={() => setDetailModal({ open: true, caseData: c })} title="التفاصيل">📋</button>
                              <button className="btn-icon" onClick={() => window.confirm('حذف القضية؟') && deleteMut.mutate(c._id)} title="حذف">🗑️</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal.open} onClose={closeModal} title={modal.id ? 'تعديل القضية' : 'إضافة قضية جديدة'} size="lg"
        footer={<>
          <button className="btn btn-secondary" onClick={closeModal}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave}>حفظ القضية</button>
        </>}
      >
        {modal.data && (
          <>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">رقم القضية <span className="required">*</span></label>
                <input className="form-control" dir="ltr" value={modal.data.caseNumber} onChange={e => set('caseNumber', e.target.value)} placeholder="234" />
              </div>
              <div className="form-group">
                <label className="form-label">السنة القضائية</label>
                <input className="form-control" dir="ltr" type="number" value={modal.data.year} onChange={e => set('year', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">الصفة</label>
                <select className="form-control" value={modal.data.role} onChange={e => set('role', e.target.value)}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">المحكمة <span className="required">*</span></label>
                <input className="form-control" value={modal.data.court} onChange={e => set('court', e.target.value)} placeholder="اسم المحكمة" />
              </div>
              <div className="form-group">
                <label className="form-label">نوع القضية</label>
                <select className="form-control" value={modal.data.caseType} onChange={e => set('caseType', e.target.value)}>
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">العميل <span className="required">*</span></label>
                <select className="form-control" value={modal.data.client} onChange={e => set('client', e.target.value)}>
                  <option value="">اختر العميل</option>
                  {clientsData?.clients?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">رقم التوكيل</label>
                <input className="form-control" dir="ltr" value={modal.data.powerOfAttorneyNum} onChange={e => set('powerOfAttorneyNum', e.target.value)} placeholder="اختياري" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">إجمالي الأتعاب</label>
                <input className="form-control" type="number" dir="ltr" value={modal.data.totalFees} onChange={e => set('totalFees', +e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">الحالة</label>
                <select className="form-control" value={modal.data.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div style={{ background: '#F8F6F0', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '14px', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--navy)', marginBottom: '10px' }}>بيانات الخصم (اختياري)</div>
              <div className="form-row">
                <div className="form-group mb-0">
                  <label className="form-label">اسم الخصم</label>
                  <input className="form-control" value={modal.data.opponent?.name} onChange={e => setOpponent('name', e.target.value)} placeholder="اختياري" />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">صفة الخصم</label>
                  <input className="form-control" value={modal.data.opponent?.role} onChange={e => setOpponent('role', e.target.value)} placeholder="اختياري" />
                </div>
              </div>
              <div className="form-row" style={{ marginTop: '12px' }}>
                <div className="form-group mb-0">
                  <label className="form-label">محامي الخصم</label>
                  <input className="form-control" value={modal.data.opponent?.lawyerName} onChange={e => setOpponent('lawyerName', e.target.value)} placeholder="اختياري" />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">هاتف المحامي</label>
                  <input className="form-control" dir="ltr" value={modal.data.opponent?.lawyerPhone} onChange={e => setOpponent('lawyerPhone', e.target.value)} placeholder="اختياري" />
                </div>
              </div>
            </div>
            <div className="form-group mb-0">
              <label className="form-label">ملاحظات</label>
              <textarea className="form-control" rows={2} value={modal.data.notes} onChange={e => set('notes', e.target.value)} placeholder="ملاحظات..." />
            </div>
          </>
        )}
      </Modal>

      {/* Detail Modal */}
      <Modal open={detailModal.open} onClose={() => setDetailModal({ open: false })} title={`تفاصيل القضية ${detailModal.caseData?.caseNumber}/${detailModal.caseData?.year}`} size="md">
        {detailModal.caseData && (() => {
          const c = detailModal.caseData;
          const rem = (c.totalFees || 0) - (c.paidFees || 0);
          return (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                {[['العميل', c.client?.name], ['المحكمة', c.court], ['النوع', c.caseType], ['الصفة', c.role], ['الحالة', c.status], ['السنة', c.year]].map(([k, v]) => (
                  <div key={k} style={{ background: 'var(--cream)', padding: '10px 12px', borderRadius: '6px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>{k}</div>
                    <div style={{ fontSize: '13.5px', fontWeight: '600' }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: 'var(--navy)', color: 'white', borderRadius: '8px', padding: '14px', display: 'flex', gap: '24px' }}>
                <div><div style={{ fontSize: '10px', opacity: 0.6, marginBottom: '3px' }}>إجمالي الأتعاب</div><div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--gold)' }}>{fmtMoney(c.totalFees)} ج</div></div>
                <div><div style={{ fontSize: '10px', opacity: 0.6, marginBottom: '3px' }}>المدفوع</div><div style={{ fontSize: '16px', fontWeight: '700', color: '#27AE60' }}>{fmtMoney(c.paidFees)} ج</div></div>
                <div><div style={{ fontSize: '10px', opacity: 0.6, marginBottom: '3px' }}>المتبقي</div><div style={{ fontSize: '16px', fontWeight: '700', color: '#E74C3C' }}>{fmtMoney(rem)} ج</div></div>
              </div>
              {c.opponent?.name && (
                <div style={{ marginTop: '14px', padding: '12px', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--navy)', marginBottom: '8px' }}>بيانات الخصم</div>
                  <div style={{ fontSize: '13px' }}><b>الاسم:</b> {c.opponent.name} &nbsp;&nbsp; <b>الصفة:</b> {c.opponent.role}</div>
                  {c.opponent.lawyerName && <div style={{ fontSize: '13px', marginTop: '4px' }}><b>المحامي:</b> {c.opponent.lawyerName} &nbsp; {c.opponent.lawyerPhone}</div>}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
