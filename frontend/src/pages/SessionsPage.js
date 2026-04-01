// ── SessionsPage ─────────────────────────────────────
import React, { useState, useEffect } from 'react';
import { sessionsAPI, casesAPI } from '../utils/api';
import { Modal, ConfirmDialog, Spinner, EmptyState, PageHeader } from '../components/ui';
import toast from 'react-hot-toast';

const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DECISIONS = ['تأجيل','حجز للحكم','استمرار التحقيق','صدور حكم','انتهاء','أخرى'];

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming'); // upcoming | all | past
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({ case:'', date:'', decision:'تأجيل', nextSessionDate:'', notes:'' });
  const [saving, setSaving] = useState(false);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const params = filter === 'upcoming' ? { upcoming: 'true' } : {};
      const data = await sessionsAPI.getAll(params);
      setSessions(data.data || DEMO_SESSIONS);
    } catch { setSessions(DEMO_SESSIONS); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSessions(); }, [filter]);
  useEffect(() => {
    casesAPI.getAll({ limit:100 }).then(d => setCases(d.cases || DEMO_CASES_LIST)).catch(() => setCases(DEMO_CASES_LIST));
  }, []);

  const handleSave = async () => {
    if (!form.case || !form.date) return toast.error('القضية والتاريخ إلزاميان');
    setSaving(true);
    try {
      await sessionsAPI.create(form);
      toast.success('✅ تم إضافة الجلسة بنجاح');
      setModalOpen(false);
      fetchSessions();
    } catch { } finally { setSaving(false); }
  };

  const grouped = {};
  (sessions.length > 0 ? sessions : DEMO_SESSIONS).forEach(s => {
    const d = new Date(s.date || s.sessionDate);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!grouped[key]) grouped[key] = { label: `${MONTHS_AR[d.getMonth()]} ${d.getFullYear()}`, sessions: [] };
    grouped[key].sessions.push(s);
  });

  return (
    <div>
      <PageHeader title="الجلسات" subtitle="إدارة ومتابعة جلسات القضايا">
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ إضافة جلسة</button>
      </PageHeader>

      <div style={{ display:'flex', gap:'8px', marginBottom:'20px' }}>
        {[['upcoming','القادمة'],['all','الكل'],['past','السابقة']].map(([v,l]) => (
          <button key={v} className={`btn ${filter===v?'btn-primary':'btn-secondary'}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div>
          {Object.values(grouped).map(group => (
            <div key={group.label} style={{ marginBottom:'24px' }}>
              <div style={{ fontSize:'13px', fontWeight:'700', color:'var(--navy)', marginBottom:'12px', padding:'6px 14px', background:'var(--gold-bg)', borderRadius:'6px', border:'1px solid var(--gold-light)', display:'inline-block' }}>
                📅 {group.label}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:'12px' }}>
                {group.sessions.map((s, i) => {
                  const d = new Date(s.date || s.sessionDate || Date.now());
                  const isPast = d < new Date();
                  return (
                    <div key={i} className="card" style={{ borderRight: `4px solid ${isPast ? '#9CA3AF' : '#22C55E'}` }}>
                      <div className="card-body" style={{ padding:'14px 16px' }}>
                        <div style={{ display:'flex', gap:'12px', alignItems:'flex-start' }}>
                          <div style={{ background: isPast ? '#9CA3AF' : 'var(--navy)', borderRadius:'10px', width:'50px', height:'50px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <div style={{ fontSize:'18px', fontWeight:'800', color: isPast ? 'white' : 'var(--gold)', lineHeight:1 }}>{d.getDate()}</div>
                            <div style={{ fontSize:'10px', color:'rgba(255,255,255,0.6)', marginTop:'1px' }}>{MONTHS_AR[d.getMonth()]}</div>
                          </div>
                          <div style={{ flex:1 }}>
                            <div style={{ fontWeight:'700', color:'var(--navy)', fontSize:'13.5px' }}>
                              قضية {s.case?.caseNumber || s.caseNumber || '234'}/{s.case?.year || s.year || '2024'}
                            </div>
                            <div style={{ fontSize:'12px', color:'#888', marginTop:'2px' }}>
                              {s.case?.client?.name || s.clientName || 'عمر المنصور'} • {s.case?.court || s.court || 'جنح الزقازيق'}
                            </div>
                            {s.decision && (
                              <div style={{ marginTop:'8px', display:'flex', gap:'6px', flexWrap:'wrap' }}>
                                <span className="badge badge-info" style={{ fontSize:'11px' }}>القرار: {s.decision}</span>
                                {s.nextSessionDate && <span className="badge badge-warning" style={{ fontSize:'11px' }}>القادمة: {new Date(s.nextSessionDate).toLocaleDateString('ar-EG')}</span>}
                              </div>
                            )}
                            {s.notes && <div style={{ fontSize:'11.5px', color:'#666', marginTop:'6px', fontStyle:'italic' }}>"{s.notes}"</div>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="إضافة جلسة جديدة" icon="📅">
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">القضية <span className="required">*</span></label>
            <select className="form-control" value={form.case} onChange={e => setForm(f => ({ ...f, case: e.target.value }))}>
              <option value="">اختر القضية</option>
              {cases.map(c => <option key={c._id} value={c._id}>{c.caseNumber}/{c.year} - {c.client?.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">تاريخ الجلسة <span className="required">*</span></label>
              <input type="date" className="form-control" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">قرار الجلسة</label>
              <select className="form-control" value={form.decision} onChange={e => setForm(f => ({ ...f, decision: e.target.value }))}>
                {DECISIONS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">تاريخ الجلسة القادمة</label>
            <input type="date" className="form-control" value={form.nextSessionDate} onChange={e => setForm(f => ({ ...f, nextSessionDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">ملاحظات</label>
            <textarea className="form-control" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} placeholder="ملاحظات حول الجلسة..." />
          </div>
          <div className="form-group">
            <label className="form-label">📎 رفع مستندات</label>
            <input type="file" className="form-control" multiple accept=".pdf,image/*" />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>إلغاء</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '⏳...' : '✅ حفظ الجلسة'}</button>
        </div>
      </Modal>
    </div>
  );
}

const DEMO_SESSIONS = [
  { date: new Date(Date.now() + 3*86400000), caseNumber:'234', year:'2024', clientName:'عمر المنصور', court:'جنح الزقازيق', decision:'تأجيل', notes:'تأجيل لحضور الشهود' },
  { date: new Date(Date.now() + 5*86400000), caseNumber:'891', year:'2024', clientName:'سامي الغامدي', court:'ابتدائي الشرقية', decision:'استمرار التحقيق' },
  { date: new Date(Date.now() + 8*86400000), caseNumber:'102', year:'2025', clientName:'هناء الشمري', court:'محكمة الأسرة' },
  { date: new Date(Date.now() - 5*86400000), caseNumber:'77', year:'2024', clientName:'خالد التميمي', court:'تجاري الزقازيق', decision:'حجز للحكم', notes:'حجز للحكم في 30 يوم' },
];
const DEMO_CASES_LIST = [
  { _id:'c1', caseNumber:'234', year:'2024', client:{ name:'عمر المنصور' } },
  { _id:'c2', caseNumber:'891', year:'2024', client:{ name:'سامي الغامدي' } },
];
