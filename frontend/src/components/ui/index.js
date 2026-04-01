import React, { useEffect } from 'react';

// ── Modal ──────────────────────────────────────────────
export function Modal({ open, onClose, title, icon, children, size = '' }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size === 'lg' ? 'modal-lg' : ''}`}>
        <div className="modal-header">
          <div className="modal-title">
            {icon && <span>{icon}</span>}
            {title}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize:'18px', color:'#999' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Confirm Dialog ─────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'تأكيد الحذف', danger = true }) {
  if (!open) return null;
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth:'400px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <span>{danger ? '⚠️' : '❓'}</span> {title || 'تأكيد'}
          </div>
        </div>
        <div className="modal-body">
          <p style={{ color:'#555', lineHeight:'1.6' }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>إلغاء</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Spinner ────────────────────────────────────────────
export function Spinner({ size = 36 }) {
  return (
    <div style={{ display:'flex', justifyContent:'center', padding:'40px' }}>
      <div style={{ width:size, height:size, border:'3px solid #EEE', borderTopColor:'var(--gold)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
    </div>
  );
}

// ── Empty State ────────────────────────────────────────
export function EmptyState({ icon = '📭', message = 'لا توجد بيانات', action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <div className="empty-text">{message}</div>
      {action && <div style={{ marginTop:'14px' }}>{action}</div>}
    </div>
  );
}

// ── Stats Card ─────────────────────────────────────────
export function StatCard({ label, value, sub, color = '', icon }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────
export function Badge({ children, type = 'gray' }) {
  return <span className={`badge badge-${type}`}>{children}</span>;
}

// ── Progress ───────────────────────────────────────────
export function ProgressBar({ value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const cls = pct >= 80 ? 'green' : pct <= 20 ? 'red' : '';
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
      <div className="progress" style={{ flex:1 }}>
        <div className={`progress-bar ${color || cls}`} style={{ width:`${pct}%` }} />
      </div>
      <span style={{ fontSize:'11px', color:'#888', minWidth:'30px', textAlign:'left' }}>{Math.round(pct)}%</span>
    </div>
  );
}

// ── Pagination ─────────────────────────────────────────
export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1);
  return (
    <div className="pagination">
      <button className="page-btn" onClick={() => onPage(page - 1)} disabled={page === 1}>‹</button>
      {nums.map(n => <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => onPage(n)}>{n}</button>)}
      <button className="page-btn" onClick={() => onPage(page + 1)} disabled={page === pages}>›</button>
    </div>
  );
}

// ── Section Header ─────────────────────────────────────
export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <div className="page-title">{title}</div>
        {subtitle && <div className="page-subtitle">{subtitle}</div>}
      </div>
      <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>{children}</div>
    </div>
  );
}
