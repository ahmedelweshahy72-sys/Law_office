import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { group: 'الرئيسية', items: [{ to: '/', label: 'لوحة التحكم', icon: '🏠', end: true }] },
  { group: 'إدارة القضايا', items: [
    { to: '/clients',  label: 'العملاء',  icon: '👥' },
    { to: '/cases',    label: 'القضايا',  icon: '📁' },
    { to: '/sessions', label: 'الجلسات', icon: '📅', badge: 3 },
  ]},
  { group: 'الموارد البشرية', items: [
    { to: '/employees', label: 'الموظفون', icon: '👤' },
    { to: '/tasks',     label: 'المهام',  icon: '✅', badge: 5 },
    { to: '/expenses',  label: 'المصاريف', icon: '💸' },
  ]},
  { group: 'المالية', items: [
    { to: '/fees',    label: 'الأتعاب', icon: '💰' },
    { to: '/reports', label: 'التقارير', icon: '📊' },
  ]},
  { group: 'النظام', items: [
    { to: '/settings', label: 'الإعدادات', icon: '⚙️' },
  ]},
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const roleLabel = { admin: 'مدير النظام', lawyer: 'محامي', employee: 'موظف' };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">⚖️</div>
          <div className="logo-name">مكتب المستشار<br/>حسين الوشاحي</div>
          <div className="logo-sub">للمحاماة والاستشارات القانونية</div>
        </div>
        {navItems.map(group => (
          <div className="nav-group" key={group.group}>
            <div className="nav-group-title">{group.group}</div>
            {group.items.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
        <div style={{marginTop:'auto',padding:'14px 18px',borderTop:'1px solid rgba(255,255,255,0.08)'}}>
          <button onClick={() => { logout(); navigate('/login'); }}
            style={{width:'100%',background:'rgba(255,255,255,0.06)',border:'none',borderRadius:'6px',padding:'9px',color:'rgba(255,255,255,0.6)',cursor:'pointer',fontFamily:'inherit',fontSize:'13px',display:'flex',alignItems:'center',gap:'8px',justifyContent:'center'}}>
            <span>🚪</span><span className="nav-label">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left"><h1 className="page-title">مكتب المستشار حسين الوشاحي</h1></div>
          <div className="topbar-right">
            <button className="topbar-btn">🔔 الإشعارات</button>
            <div className="user-pill">
              <div style={{textAlign:'right'}}>
                <div className="user-name">{user?.name}</div>
                <div className="user-role">{roleLabel[user?.role]}</div>
              </div>
              <div className="user-avatar">{user?.name?.charAt(0)}</div>
            </div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
