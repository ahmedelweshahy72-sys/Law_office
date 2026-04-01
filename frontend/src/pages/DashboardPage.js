import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../utils/api';
import { StatCard, Spinner, EmptyState } from '../components/ui';
import { format, parseISO } from 'date-fns';
import { arSA } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), dashboardAPI.getUpcomingSessions(), dashboardAPI.getAlerts()])
      .then(([s, sess, al]) => { setStats(s); setSessions(sess); setAlerts(al); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const pieData = [
    { name: 'نشطة', value: stats?.activeCases || 32, color: '#22C55E' },
    { name: 'قيد النظر', value: Math.round((stats?.totalCases || 58) * 0.2), color: '#F59E0B' },
    { name: 'محجوزة', value: Math.round((stats?.totalCases || 58) * 0.1), color: '#EF4444' },
    { name: 'مغلقة', value: Math.round((stats?.totalCases || 58) * 0.25), color: '#9CA3AF' },
  ];

  const barData = MONTHS_AR.slice(0, 6).map((m, i) => ({
    name: m, أتعاب: Math.round(15000 + Math.random() * 30000), مصاريف: Math.round(2000 + Math.random() * 8000)
  }));

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:'24px' }}>
        <div className="page-title">لوحة التحكم</div>
        <div className="page-subtitle">{new Date().toLocaleDateString('ar-EG', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</div>
      </div>

      {/* Stats */}
      <div className="stats-grid stats-grid-6" style={{ marginBottom:'22px' }}>
        <StatCard label="إجمالي العملاء" value={stats?.totalClients ?? 47} sub="عميل نشط" />
        <StatCard label="إجمالي القضايا" value={stats?.totalCases ?? 58} sub={`${stats?.activeCases ?? 32} نشطة`} color="blue" />
        <StatCard label="إجمالي الأتعاب" value={`${Math.round((stats?.totalFees ?? 184000) / 1000)}K`} sub="جنيه مصري" color="green" />
        <StatCard label="المحصّل" value={`${Math.round((stats?.paidFees ?? 126000) / 1000)}K`} sub={`متبقي: ${Math.round((stats?.remainingFees ?? 58000) / 1000)}K`} color="purple" />
        <StatCard label="المصاريف" value={`${Math.round((stats?.totalExpenses ?? 23400) / 1000)}K`} sub="جنيه مصري" color="red" />
        <StatCard label="جلسات قادمة" value={stats?.upcomingSessions ?? 7} sub="خلال 7 أيام" color="teal" />
      </div>

      {/* Row 1: Sessions + Alerts */}
      <div className="two-col" style={{ marginBottom:'20px' }}>
        {/* Upcoming sessions */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📅 الجلسات القادمة</div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/sessions')}>عرض الكل ←</button>
          </div>
          <div className="card-body" style={{ padding:'14px 20px' }}>
            {sessions.length === 0 && <EmptyState icon="📅" message="لا توجد جلسات قادمة" />}
            {(sessions.length > 0 ? sessions : DEMO_SESSIONS).slice(0, 4).map((s, i) => {
              const date = s.date ? new Date(s.date) : new Date(Date.now() + (i+1) * 2 * 86400000);
              return (
                <div key={i} className="session-item">
                  <div className="session-date-box">
                    <div className="session-day">{date.getDate()}</div>
                    <div className="session-month">{MONTHS_AR[date.getMonth()]}</div>
                  </div>
                  <div>
                    <div style={{ fontSize:'13px', fontWeight:'700', color:'var(--navy)' }}>
                      قضية {s.case?.caseNumber ?? s.caseNumber ?? '234'}/{s.case?.year ?? s.year ?? '2024'}
                    </div>
                    <div style={{ fontSize:'11.5px', color:'#888', marginTop:'2px' }}>
                      {s.case?.client?.name ?? s.clientName ?? 'عمر المنصور'} • {s.case?.court ?? s.court ?? 'جنح الزقازيق'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🔔 التنبيهات</div>
            <span className="badge badge-danger" style={{ fontSize:'11px' }}>{(alerts.length || 5)} تنبيه</span>
          </div>
          <div className="card-body" style={{ padding:'14px 20px' }}>
            <div className="alert-list">
              {(alerts.length > 0 ? alerts : DEMO_ALERTS).slice(0, 5).map((a, i) => (
                <div key={i} className="alert-item">
                  <div className={`alert-dot ${a.type || (i === 0 ? 'danger' : i < 3 ? 'warning' : 'success')}`} />
                  <div style={{ flex:1, fontSize:'12.5px', color:'#444', lineHeight:'1.5' }}>{a.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Bar chart + Pie chart */}
      <div className="two-col" style={{ marginBottom:'20px' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">📈 الأتعاب والمصاريف (6 أشهر)</div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top:0, right:0, left:-20, bottom:0 }}>
                <XAxis dataKey="name" tick={{ fontSize:11 }} />
                <YAxis tick={{ fontSize:11 }} />
                <Tooltip formatter={(v) => `${v.toLocaleString()} ج`} />
                <Legend wrapperStyle={{ fontSize:'12px' }} />
                <Bar dataKey="أتعاب" fill="#C9A84C" radius={[4,4,0,0]} />
                <Bar dataKey="مصاريف" fill="#EF4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">📊 توزيع حالات القضايا</div>
          </div>
          <div className="card-body" style={{ display:'flex', alignItems:'center', justifyContent:'center' }}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [`${v} قضية`, n]} />
                <Legend wrapperStyle={{ fontSize:'12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent cases */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">📁 أحدث القضايا</div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/cases')}>عرض الكل ←</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>رقم القضية</th><th>العميل</th><th>المحكمة</th><th>النوع</th><th>الأتعاب</th><th>المحصّل</th><th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CASES.map((c, i) => (
                <tr key={i} style={{ cursor:'pointer' }} onClick={() => navigate('/cases')}>
                  <td><span className="code-badge">{c.num}/{c.year}</span></td>
                  <td style={{ fontWeight:'600' }}>{c.client}</td>
                  <td>{c.court}</td>
                  <td><span className="badge badge-info">{c.type}</span></td>
                  <td>{c.fees.toLocaleString()} ج</td>
                  <td style={{ color: c.paid / c.fees >= 0.8 ? '#22C55E' : c.paid === 0 ? '#EF4444' : '#F59E0B', fontWeight:'600' }}>{c.paid.toLocaleString()} ج</td>
                  <td><span className={`badge status-${c.status}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const DEMO_SESSIONS = [
  { caseNumber:'234', year:'2024', clientName:'عمر المنصور', court:'جنح الزقازيق' },
  { caseNumber:'891', year:'2024', clientName:'سامي الغامدي', court:'ابتدائي الشرقية' },
  { caseNumber:'102', year:'2025', clientName:'هناء الشمري', court:'محكمة الأسرة' },
  { caseNumber:'77', year:'2024', clientName:'خالد التميمي', court:'تجاري الزقازيق' },
];

const DEMO_ALERTS = [
  { type:'danger', message:'جلسة قضية 234/2024 - عمر المنصور - غداً الساعة 10 صباحاً' },
  { type:'warning', message:'مبلغ متأخر: خالد التميمي - 15,000 جنيه لم يُسدد منذ 30 يوم' },
  { type:'warning', message:'مهمة متأخرة: مراجعة عقد شركة النور - تجاوزت الموعد بـ 3 أيام' },
  { type:'success', message:'تم استلام دفعة من سامي الغامدي - 8,000 جنيه بالأمس' },
  { type:'warning', message:'تجديد توكيل عميل: أحمد فهد - ينتهي خلال أسبوع' },
];

const DEMO_CASES = [
  { num:'234', year:'2024', client:'عمر المنصور', court:'جنح الزقازيق', type:'جنائية', fees:40000, paid:25000, status:'نشطة' },
  { num:'891', year:'2024', client:'سامي الغامدي', court:'ابتدائي الشرقية', type:'مدنية', fees:20000, paid:18000, status:'قيد النظر' },
  { num:'77', year:'2024', client:'خالد التميمي', court:'تجاري الزقازيق', type:'تجارية', fees:15000, paid:0, status:'محجوزة' },
  { num:'102', year:'2025', client:'هناء الشمري', court:'محكمة الأسرة', type:'أسرة', fees:30000, paid:5000, status:'نشطة' },
  { num:'201', year:'2024', client:'نوف السبيعي', court:'جنح الزقازيق', type:'جنائية', fees:25000, paid:25000, status:'مغلقة' },
];
