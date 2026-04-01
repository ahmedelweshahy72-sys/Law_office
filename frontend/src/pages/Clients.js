import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsAPI } from '../utils/api';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

const EMPTY_CLIENT = { name: '', phone: '', phone2: '', address: '', nationalId: '', notes: '' };

export default function Clients() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, data: null });

  const { data, isLoading } = useQuery({
    queryKey: ['clients', search],
    queryFn: () => clientsAPI.getAll({ search }),
    placeholderData: {
      clients: [
        { _id:'1', code:'CLT-0001', name:'عمر المنصور',   phone:'0501234567', address:'الزقازيق، الشرقية', isActive:true },
        { _id:'2', code:'CLT-0002', name:'سامي الغامدي', phone:'0551234567', address:'القاهرة',          isActive:true },
        { _id:'3', code:'CLT-0003', name:'هناء الشمري',  phone:'0521234567', address:'الإسماعيلية',       isActive:true },
        { _id:'4', code:'CLT-0004', name:'خالد التميمي', phone:'0561234567', address:'بلبيس، الشرقية',   isActive:false },
        { _id:'5', code:'CLT-0005', name:'نوف السبيعي',  phone:'0531234567', address:'الزقازيق',          isActive:true },
      ], total: 5
    }
  });

  const createMut = useMutation({
    mutationFn: clientsAPI.create,
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('تم إضافة العميل بنجاح'); closeModal(); }
  });
  const updateMut = useMutation({
    mutationFn: ({ id, data }) => clientsAPI.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('تم تحديث البيانات'); closeModal(); }
  });
  const deleteMut = useMutation({
    mutationFn: clientsAPI.delete,
    onSuccess: () => { qc.invalidateQueries(['clients']); toast.success('تم حذف العميل'); }
  });

  const openAdd  = () => setModal({ open: true, data: { ...EMPTY_CLIENT } });
  const openEdit = (c) => setModal({ open: true, data: { ...c }, id: c._id });
  const closeModal = () => setModal({ open: false, data: null });

  const handleSave = () => {
    const { id, ...rest } = modal;
    if (id) updateMut.mutate({ id, data: modal.data });
    else createMut.mutate(modal.data);
  };

  const handleDelete = (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العميل؟')) deleteMut.mutate(id);
  };

  const clients = data?.clients || [];

  return (
    <div>
      <div className="page-header">
        <h1>العملاء ({data?.total || 0})</h1>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ إضافة عميل</button>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrap" style={{ maxWidth: '380px' }}>
          <input className="form-control search-icon" placeholder="ابحث بالاسم أو الهاتف أو الكود..." value={search} onChange={e => setSearch(e.target.value)} />
          <span className="search-icon">🔍</span>
        </div>
        <select className="form-control" style={{ width: 'auto' }}>
          <option>جميع العملاء</option>
          <option>نشطون</option>
          <option>غير نشطين</option>
        </select>
      </div>

      <div className="card">
        {isLoading
          ? <div className="page-loader"><div className="spinner"/></div>
          : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>الكود</th><th>الاسم</th><th>الهاتف</th><th>العنوان</th>
                    <th>الرقم القومي</th><th>الحالة</th><th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {!clients.length
                    ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>لا توجد عملاء</td></tr>
                    : clients.map(c => (
                      <tr key={c._id}>
                        <td><span style={{ fontFamily: 'monospace', fontSize: '12px', background: '#F0EDE8', padding: '2px 8px', borderRadius: '4px' }}>{c.code}</span></td>
                        <td style={{ fontWeight: 600 }}>{c.name}</td>
                        <td dir="ltr">{c.phone}</td>
                        <td>{c.address}</td>
                        <td>{c.nationalId || <span className="text-muted">—</span>}</td>
                        <td><Badge value={c.isActive ? 'نشط' : 'متوقف'} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button className="btn-icon" title="تعديل" onClick={() => openEdit(c)}>✏️</button>
                            <button className="btn-icon" title="عرض">👁️</button>
                            <button className="btn-icon" title="حذف" onClick={() => handleDelete(c._id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )
        }
      </div>

      {/* Modal */}
      <Modal
        open={modal.open}
        onClose={closeModal}
        title={modal.id ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>إلغاء</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={createMut.isPending || updateMut.isPending}>
              {createMut.isPending || updateMut.isPending ? 'جاري الحفظ...' : 'حفظ العميل'}
            </button>
          </>
        }
      >
        {modal.data && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">الاسم الكامل <span className="required">*</span></label>
                <input className="form-control" value={modal.data.name} onChange={e => setModal(m => ({ ...m, data: { ...m.data, name: e.target.value } }))} placeholder="اسم العميل" />
              </div>
              <div className="form-group">
                <label className="form-label">رقم الهاتف <span className="required">*</span></label>
                <input className="form-control" dir="ltr" value={modal.data.phone} onChange={e => setModal(m => ({ ...m, data: { ...m.data, phone: e.target.value } }))} placeholder="01XXXXXXXXX" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">هاتف بديل</label>
                <input className="form-control" dir="ltr" value={modal.data.phone2} onChange={e => setModal(m => ({ ...m, data: { ...m.data, phone2: e.target.value } }))} placeholder="اختياري" />
              </div>
              <div className="form-group">
                <label className="form-label">الرقم القومي</label>
                <input className="form-control" dir="ltr" value={modal.data.nationalId} onChange={e => setModal(m => ({ ...m, data: { ...m.data, nationalId: e.target.value } }))} placeholder="14 رقم" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">العنوان</label>
              <input className="form-control" value={modal.data.address} onChange={e => setModal(m => ({ ...m, data: { ...m.data, address: e.target.value } }))} placeholder="المدينة، المحافظة" />
            </div>
            <div className="form-group">
              <label className="form-label">ملاحظات</label>
              <textarea className="form-control" rows={3} value={modal.data.notes} onChange={e => setModal(m => ({ ...m, data: { ...m.data, notes: e.target.value } }))} placeholder="ملاحظات إضافية..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">صورة البطاقة</label>
                <input type="file" className="form-control" accept="image/*" />
              </div>
              <div className="form-group">
                <label className="form-label">ملف التوكيل</label>
                <input type="file" className="form-control" accept=".pdf,image/*" />
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
