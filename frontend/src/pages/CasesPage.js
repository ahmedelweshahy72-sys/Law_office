import React, { useState, useEffect, useCallback } from 'react';
import { casesAPI, clientsAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, EmptyState, PageHeader, Pagination, ProgressBar } from '../components/ui';
import toast from 'react-hot-toast';

const EMPTY_FORM = { caseNumber:'', year: new Date().getFullYear().toString(), role:'مدعي', court:'', caseType:'جنائية', client:'', powerOfAttorneyNum:'', opponentName:'', opponentRole:'', opponentLawyerName:'', opponentLawyerPhone:'', totalFees:'', notes:'', status:'نشطة' };

const STATUS_BADGE = { 'نشطة':'badge-success','قيد النظر':'badge-warning','محجوزة':'badge-danger','مغلقة':'badge-gray','مكسوبة':'badge-success','مخسورة':'badge-danger' };
const CASE_TYPES = ['جنائية','مدنية','تجارية','أسرة','عمالية','إدارية','أخرى'];
const ROLES = ['مدعي','مدعى عليه','محكوم عليه','مستأنف','مستأنف ضده'];
const STATUSES = ['نشطة','قيد النظر','محجوزة','مغلقة','مكسوبة','مخسورة'];

export default function CasesPage() {
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [detailCase, setDetailCase] = useState(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.caseType = typeFilter;
      const data = await casesAPI.getAll(params);
      setCases(data.cases || DEMO_CASES);
      setTotal(data.total || DEMO_CASES.length);
      setPages(data.pages || 1);
    } catch { setCases(DEMO_CASES); setTotal(DEMO_CASES.length); } 
    finally { setLoading(false); }
  }, [search, page, statusFilter, typeFilter]);

  useEffect(() => { fetchCases(); }, [fetchCases]);

  useEffect(() => {
    clientsAPI.getAll({ limit: 100 }).then(d => setClients(d.clients || DEMO_CLIENTS_LIST)).catch(() => setClients(DEMO_CLIENTS_LIST));
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ caseNumber: c.caseNumber, year: String(c.year), role: c.role, court: c.court, caseType: c.caseType, client: c.client?._id || c.client || '', powerOfAttorneyNum: c.powerOfAttorneyNum||'', opponentName: c.opponent?.name||'', opponentRole: c.opponent?.role||'', opponentLawyerName: c.opponent?.lawyerName||'', opponentLawyerPhone: c.opponent?.lawyerPhone||'', totalFees: String(c.totalFees||''), notes: c.notes||'', status: c.status });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.caseNumber || !form.court || !form.client) return toast.error('رقم القضية، المحكمة، والعميل إلزاميون');
    setSaving(true);
    const payload = { ...form, year: Number(form.year), totalFees: Number(form.totalFees) || 0, opponent: { name: form.opponentName, role: form.opponentRole, lawyerName: form.opponentLawyerName, lawyerPhone: form.opponentLawyerPhone } };
    try {
      if (editing) { await casesAPI.update(editing._id, payload); toast.success('✅ تم تحديث القضية'); }
      else { await casesAPI.create(payload); toast.success('✅ تم إضافة القضية'); }
      setModalOpen(false); fetchCases();
    } catch { } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await casesAPI.delete(id); toast.success('تم حذف القضية'); fetchCases(); } catch { }
  };

  return (
    <div>
      <PageHeader title="القضايا" subtitle={`إجمالي: ${total} قضية`}>
        <button className="btn btn-primary" onClick={openAdd}>+ إضافة قضية</button>
      </PageHeader>

      <div className="filter-bar">
        <div style={{ position:'relative', flex:1, maxWidth:'300px' }}>
          <span style={{ position:'absolute', right:'11px', top:'50%', transform:'translateY(-50%)', color:'#BBB' }}>🔍</span>
          <input className="form-control" style={{ paddingRight:'36px' }} placeholder="بحث برقم القضية أو العميل..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-control" style={{ width:'150px' }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">جميع الحالات</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="form-control" style={{ width:'150px' }} value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="">جميع الأنواع</option>
          {CASE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <Spinner /> : cases.length === 0 ? (
          <EmptyState icon="📁" message="لا توجد قضايا" action={<button className="btn btn-primary" onClick={openAdd}>+ إضافة قضية</button>} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>رقم القضية</th><th>الصفة</th><th>العميل</th><th>المحكمة</th><th>النوع</th><th>الخصم</th><th>الأتعاب</th><th>نسبة السداد</th><th>الحالة</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                {cases.map(c => {
                  const pct = c.totalFees > 0 ? Math.round((c.paidFees / c.totalFees) * 100) : 0;
                  return (
                    <tr key={c._id || c.caseNumber} style={{ cursor:'pointer' }} onClick={() => setDetailCase(c)}>
                      <td><span className="code-badge">{c.caseNumber}/{c.year}</span></td>
                      <td><span className="badge badge-navy" style={{ fontSize:'10.5px' }}>{c.role}</span></td>
                      <td style={{ fontWeight:'700' }}>{c.client?.name || c.clientName}</td>
                      <td>{c.court}</td>
                      <td><span className="badge badge-info">{c.caseType}</span></td>
                      <td style={{ color:'#888' }}>{c.opponent?.name || c.opponentName || '—'}</td>
                      <td style={{ fontWeight:'600' }}>{(c.totalFees || 0).toLocaleString()} ج</td>
                      <td style={{ minWidth:'120px' }}>
                        <ProgressBar value={c.paidFees || 0} max={c.totalFees || 1} />
                      </td>
                      <td><span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`}>{c.status}</span></td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="table-actions">
                          <button className="btn btn-ghost btn-icon" onClick={() => openEdit(c)}>✏️</button>
                          <button className="btn btn-ghost btn-icon" onClick={() => setDeleteId(c._id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={page} pages={pages} onPage={setPage} />

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل القضية' : 'إضافة قضية جديدة'} icon="📁" size="lg">
        <div className="modal-body">
          <div style={{ background:'var(--gold-bg)', border:'1px solid var(--gold-light)', borderRadius:'8px', padding:'12px 16px', marginBottom:'16px', fontSize:'12.5px', color:'var(--gold-dark)', fontWeight:'600' }}>
            📌 بيانات القضية الأساسية
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">رقم القضية <span className="required">*</span></label>
              <input className="form-control" value={form.caseNumber} onChange={e => set('caseNumber', e.target.value)} placeholder="مثال: 234" />
            </div>
            <div className="form-group">
              <label className="form-label">السنة القضائية <span className="required">*</span></label>
              <input className="form-control" value={form.year} onChange={e => set('year', e.target.value)} placeholder="2025" maxLength={4} />
            </div>
            <div className="form-group">
              <label className="form-label">الصفة <span className="required">*</span></label>
              <select className="form-control" value={form.role} onChange={e => set('role', e.target.value)}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">المحكمة <span className="required">*</span></label>
              <input className="form-control" value={form.court} onChange={e => set('court', e.target.value)} placeholder="اسم المحكمة والدائرة" />
            </div>
            <div className="form-group">
              <label className="form-label">نوع القضية</label>
              <select className="form-control" value={form.caseType} onChange={e => set('caseType', e.target.value)}>
                {CASE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">العميل <span className="required">*</span></label>
              <select className="form-control" value={form.client} onChange={e => set('client', e.target.value)}>
                <option value="">اختر العميل</option>
                {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">رقم التوكيل</label>
              <input className="form-control" value={form.powerOfAttorneyNum} onChange={e => set('powerOfAttorneyNum', e.target.value)} placeholder="اختياري" />
            </div>
          </div>

          <div style={{ background:'#F8F5EF', borderRadius:'8px', padding:'12px 16px', marginBottom:'16px', fontSize:'12.5px', color:'var(--navy)', fontWeight:'600', marginTop:'6px' }}>
            👤 بيانات الخصم (اختياري)
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">اسم الخصم</label>
              <input className="form-control" value={form.opponentName} onChange={e => set('opponentName', e.target.value)} placeholder="اختياري" />
            </div>
            <div className="form-group">
              <label className="form-label">صفة الخصم</label>
              <input className="form-control" value={form.opponentRole} onChange={e => set('opponentRole', e.target.value)} placeholder="مدعي / مدعى عليه..." />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">محامي الخصم</label>
              <input className="form-control" value={form.opponentLawyerName} onChange={e => set('opponentLawyerName', e.target.value)} placeholder="اختياري" />
            </div>
            <div className="form-group">
              <label className="form-label">هاتف محامي الخصم</label>
              <input className="form-control" value={form.opponentLawyerPhone} onChange={e => set('opponentLawyerPhone', e.target.value)} placeholder="اختياري" dir="ltr" />
            </div>
          </div>

          <div style={{ background:'#F0FDF4', borderRadius:'8px', padding:'12px 16px', marginBottom:'16px', fontSize:'12.5px', color:'#166534', fontWeight:'600', marginTop:'6px' }}>
            💰 الأتعاب والحالة
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">إجمالي الأتعاب (جنيه)</label>
              <input className="form-control" type="number" value={form.totalFees} onChange={e => set('totalFees', e.target.value)} placeholder="0" min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">حالة القضية</label>
              <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">ملاحظات</label>
            <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} placeholder="ملاحظات إضافية..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? '⏳ جارٍ الحفظ...' : editing ? '💾 حفظ التعديلات' : '✅ إضافة القضية'}
          </button>
        </div>
      </Modal>

      {/* Case Detail Modal */}
      {detailCase && (
        <Modal open={!!detailCase} onClose={() => setDetailCase(null)} title={`قضية ${detailCase.caseNumber}/${detailCase.year}`} icon="📁" size="lg">
          <div className="modal-body">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', marginBottom:'16px' }}>
              {[
                { label:'العميل', value: detailCase.client?.name || detailCase.clientName },
                { label:'المحكمة', value: detailCase.court },
                { label:'نوع القضية', value: detailCase.caseType },
                { label:'الصفة', value: detailCase.role },
                { label:'الحالة', value: detailCase.status },
                { label:'الخصم', value: detailCase.opponent?.name || '—' },
              ].map(item => (
                <div key={item.label} style={{ background:'#F8F5EF', borderRadius:'8px', padding:'10px 12px' }}>
                  <div style={{ fontSize:'11px', color:'#888', marginBottom:'3px' }}>{item.label}</div>
                  <div style={{ fontSize:'13px', fontWeight:'700', color:'var(--navy)' }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div style={{ background:'#F0FDF4', borderRadius:'8px', padding:'14px', display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px' }}>
              <div style={{ textAlign:'center' }}><div style={{ fontSize:'11px', color:'#888' }}>إجمالي الأتعاب</div><div style={{ fontSize:'18px', fontWeight:'800', color:'var(--navy)' }}>{(detailCase.totalFees||0).toLocaleString()} ج</div></div>
              <div style={{ textAlign:'center' }}><div style={{ fontSize:'11px', color:'#888' }}>المحصّل</div><div style={{ fontSize:'18px', fontWeight:'800', color:'#22C55E' }}>{(detailCase.paidFees||0).toLocaleString()} ج</div></div>
              <div style={{ textAlign:'center' }}><div style={{ fontSize:'11px', color:'#888' }}>المتبقي</div><div style={{ fontSize:'18px', fontWeight:'800', color:'#EF4444' }}>{((detailCase.totalFees||0)-(detailCase.paidFees||0)).toLocaleString()} ج</div></div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setDetailCase(null)}>إغلاق</button>
            <button className="btn btn-primary" onClick={() => { openEdit(detailCase); setDetailCase(null); }}>✏️ تعديل</button>
          </div>
        </Modal>
      )}

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => handleDelete(deleteId)} title="حذف القضية" message="هل أنت متأكد من حذف هذه القضية؟" confirmText="حذف القضية" />
    </div>
  );
}

const DEMO_CASES = [
  { _id:'1', caseNumber:'234', year:2024, role:'مدعي', court:'جنح الزقازيق', caseType:'جنائية', client:{ name:'عمر المنصور' }, opponent:{ name:'أحمد علي' }, totalFees:40000, paidFees:25000, status:'نشطة' },
  { _id:'2', caseNumber:'891', year:2024, role:'مدعى عليه', court:'ابتدائي الشرقية', caseType:'مدنية', client:{ name:'سامي الغامدي' }, opponent:{ name:'شركة النيل' }, totalFees:20000, paidFees:18000, status:'قيد النظر' },
  { _id:'3', caseNumber:'77', year:2024, role:'مستأنف', court:'تجاري الزقازيق', caseType:'تجارية', client:{ name:'خالد التميمي' }, opponent:{ name:'بنك القاهرة' }, totalFees:15000, paidFees:0, status:'محجوزة' },
  { _id:'4', caseNumber:'102', year:2025, role:'مدعي', court:'محكمة الأسرة', caseType:'أسرة', client:{ name:'هناء الشمري' }, opponent:{}, totalFees:30000, paidFees:5000, status:'نشطة' },
  { _id:'5', caseNumber:'201', year:2024, role:'محكوم عليه', court:'جنح الزقازيق', caseType:'جنائية', client:{ name:'نوف السبيعي' }, opponent:{}, totalFees:25000, paidFees:25000, status:'مغلقة' },
];
const DEMO_CLIENTS_LIST = [
  { _id:'c1', name:'عمر المنصور' }, { _id:'c2', name:'سامي الغامدي' }, { _id:'c3', name:'هناء الشمري' }, { _id:'c4', name:'خالد التميمي' },
];
