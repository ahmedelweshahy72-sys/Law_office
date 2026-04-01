import React, { useState, useEffect, useCallback } from 'react';
import { clientsAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, EmptyState, PageHeader, Pagination } from '../components/ui';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name:'', phone:'', phone2:'', address:'', nationalId:'', notes:'' };

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const data = await clientsAPI.getAll({ search, page, limit: 15 });
      setClients(data.clients || DEMO_CLIENTS);
      setTotal(data.total || DEMO_CLIENTS.length);
      setPages(data.pages || 1);
    } catch {
      setClients(DEMO_CLIENTS);
      setTotal(DEMO_CLIENTS.length);
    } finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, phone: c.phone, phone2: c.phone2||'', address: c.address||'', nationalId: c.nationalId||'', notes: c.notes||'' }); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.phone.trim()) return toast.error('الاسم والهاتف إلزاميان');
    setSaving(true);
    try {
      if (editing) {
        await clientsAPI.update(editing._id, form);
        toast.success('✅ تم تحديث بيانات العميل');
      } else {
        await clientsAPI.create(form);
        toast.success('✅ تم إضافة العميل بنجاح');
      }
      setModalOpen(false);
      fetchClients();
    } catch { } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await clientsAPI.delete(id);
      toast.success('تم حذف العميل');
      fetchClients();
    } catch { }
  };

  return (
    <div>
      <PageHeader title="العملاء" subtitle={`إجمالي: ${total} عميل`}>
        <button className="btn btn-primary" onClick={openAdd}>+ إضافة عميل</button>
      </PageHeader>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input" style={{ flex:1, maxWidth:'320px', position:'relative' }}>
          <span className="search-icon">🔍</span>
          <input className="form-control" style={{ paddingRight:'36px' }} placeholder="بحث بالاسم أو الهاتف أو الكود..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-control" style={{ width:'160px' }}>
          <option>جميع العملاء</option><option>نشطون</option><option>غير نشطين</option>
        </select>
        <button className="btn btn-secondary" onClick={fetchClients}>🔄 تحديث</button>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? <Spinner /> : clients.length === 0 ? (
          <EmptyState icon="👥" message="لا يوجد عملاء" action={<button className="btn btn-primary" onClick={openAdd}>+ إضافة عميل</button>} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>الكود</th><th>الاسم</th><th>الهاتف</th><th>العنوان</th><th>القضايا</th><th>الملاحظات</th><th>الحالة</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c._id || c.code}>
                    <td><span className="code-badge">{c.code || 'CLT-001'}</span></td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'9px' }}>
                        <div className="avatar avatar-navy" style={{ width:'32px', height:'32px', fontSize:'12px' }}>{c.name?.charAt(0)}</div>
                        <span style={{ fontWeight:'700' }}>{c.name}</span>
                      </div>
                    </td>
                    <td dir="ltr" style={{ textAlign:'right' }}>{c.phone}</td>
                    <td>{c.address || '—'}</td>
                    <td><span className="badge badge-info">{c.casesCount || c.cases?.length || 0} قضايا</span></td>
                    <td style={{ maxWidth:'180px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'#888', fontSize:'12px' }}>{c.notes || '—'}</td>
                    <td><span className={`badge ${c.isActive !== false ? 'badge-success' : 'badge-gray'}`}>{c.isActive !== false ? 'نشط' : 'موقوف'}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-icon" title="تعديل" onClick={() => openEdit(c)}>✏️</button>
                        <button className="btn btn-ghost btn-icon" title="حذف" onClick={() => setDeleteId(c._id || c.code)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={page} pages={pages} onPage={setPage} />

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'} icon="👤">
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الاسم الكامل <span className="required">*</span></label>
              <input className="form-control" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="أدخل اسم العميل" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">رقم الهاتف <span className="required">*</span></label>
              <input className="form-control" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="01XXXXXXXXX" dir="ltr" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">هاتف إضافي</label>
              <input className="form-control" value={form.phone2} onChange={e => setForm(f => ({ ...f, phone2: e.target.value }))} placeholder="اختياري" dir="ltr" />
            </div>
            <div className="form-group">
              <label className="form-label">الرقم القومي</label>
              <input className="form-control" value={form.nationalId} onChange={e => setForm(f => ({ ...f, nationalId: e.target.value }))} placeholder="14 رقم" maxLength={14} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">العنوان</label>
            <input className="form-control" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="المدينة، المحافظة" />
          </div>
          <div className="form-group">
            <label className="form-label">ملاحظات</label>
            <textarea className="form-control" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="أي معلومات إضافية..." rows={3} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">📷 صورة بطاقة الهوية</label>
              <input type="file" className="form-control" accept="image/*,.pdf" />
            </div>
            <div className="form-group">
              <label className="form-label">📄 ملف التوكيل</label>
              <input type="file" className="form-control" accept="image/*,.pdf" />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? '⏳ جارٍ الحفظ...' : editing ? '💾 حفظ التعديلات' : '✅ إضافة العميل'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="حذف العميل"
        message="هل أنت متأكد من حذف هذا العميل؟ سيتم حذف جميع بياناته المرتبطة."
        confirmText="حذف العميل"
      />
    </div>
  );
}

const DEMO_CLIENTS = [
  { _id:'1', code:'CLT-0001', name:'عمر المنصور', phone:'0501234567', address:'الزقازيق، الشرقية', casesCount:2, isActive:true },
  { _id:'2', code:'CLT-0002', name:'سامي الغامدي', phone:'0551234567', address:'القاهرة، مدينة نصر', casesCount:1, isActive:true },
  { _id:'3', code:'CLT-0003', name:'هناء الشمري', phone:'0521234567', address:'الإسماعيلية', casesCount:1, isActive:true },
  { _id:'4', code:'CLT-0004', name:'خالد التميمي', phone:'0561234567', address:'بلبيس، الشرقية', casesCount:1, isActive:false, notes:'عميل متوقف بسبب عدم السداد' },
  { _id:'5', code:'CLT-0005', name:'نوف السبيعي', phone:'0531234567', address:'الزقازيق', casesCount:3, isActive:true },
  { _id:'6', code:'CLT-0006', name:'محمد الحربي', phone:'0541234567', address:'أبو كبير، الشرقية', casesCount:2, isActive:true },
];
