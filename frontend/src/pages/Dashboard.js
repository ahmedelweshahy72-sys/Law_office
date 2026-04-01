import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '../utils/api';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const fmtMoney = n => new Intl.NumberFormat('ar-EG').format(n || 0);
const fmtDate = d => { try { return format(new Date(d), 'dd MMM', { locale: ar }); } catch { return '—'; } };

const alertColors = { danger: '#E74C3C', warning: '#F39C12', success: '#27AE60', info: '#2980B9' };

const monthData = [
  { name: 'سبتمبر', fees: 28000, expenses: 4200 },
  { name: 'أكتوبر', fees: 35000, expenses: 5100 },
  { name: 'نوفمبر', fees: 22000, expenses: 3800 },
  { name: 'ديسمبر', fees: 41000, expenses: 6200 },
  { name: 'يناير',  fees: 38000, expenses: 4900 },
];

const caseTypeData = [
  { name: 'جنائية', value: 18 }, { name: 'مدنية', value: 14 },
  { name: 'تجارية', value: 10 }, { name: 'أسرة', value: 9 }, { name: 'أخرى', value: 7 },
];
const PIE_COLORS = ['#C9A84C', '#1A2744', '#2E3D6B', '#8B6914', '#E8D5A3'];

export default function Dashboard() {
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardAPI.getStats,
    placeholderData: { totalClients:47, totalCases:58, activeCases:32, totalFees:184000, paidFees:126000, remainingFees:58000, totalExpenses:23400, upcomingSessions:7, pendingTasks:5 }
  });

  const { data: sessions } = useQuery({
    queryKey: ['upcoming-sessions'],
    queryFn: dashboardAPI.getUpcomingSessions,
    placeholderData: [
      { _id:'1', date: new Date(Date.now()+3*86400000), case: { caseNumber:'234', year:2024, court:'جنح الزقازيق', client:{name:'عمر المنصور'} } },
      { _id:'2', date: new Date(Date.now()+5*86400000), case: { caseNumber:'891', year:2024, court:'ابتدائي الشرقية', client:{name:'سامي الغامدي'} } },
      { _id:'3', date: new Date(Date.now()+8*86400000), case: { caseNumber:'102', year:2025, court:'محكمة الأسرة', client:{name:'هناء الشمري'} } },
    ]
  });

  const { data: alerts } = useQuery({
    queryKey: ['alerts'],
    queryFn: dashboardAPI.getAlerts,
    placeholderData: [
      { type:'danger',  message:'جلسة قضية 234/2024 - عمر المنصور غداً الساعة 10 صباحاً', date: new Date() },
      { type:'warning', message:'مبلغ متأخر: خالد التميمي - 15,000 جنيه منذ 30 يوم', date: new Date() },
      { type:'success', message:'تم استلام دفعة من سامي الغامدي - 8,000 جنيه', date: new Date() },
      { type:'warning', message:'مهمة متأخرة: مراجعة عقد شركة النور', date: new Date() },
      { type:'danger',  message:'تجديد توكيل عميل أحمد فهد ينتهي خلال أسبوع', date: new Date() },
    ]
  });

  const s = stats || {};
  const collectionRate = s.totalFees ? Math.round((s.paidFees / s.totalFees) * 100) : 0;
  const netProfit = (s.paidFees || 0) - (s.totalExpenses || 0);

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'إجمالي العملاء',     value: s.totalClients,      sub: 'عميل نشط',          color: '' },
          { label: 'القضايا النشطة',     value: s.activeCases,       sub: `من ${s.totalCases} قضية`, color: 'info' },
          { label: 'إجمالي الأتعاب',    value: fmtMoney(s.totalFees), sub: 'جنيه مصري',        color: 'success' },
          { label: 'المحصل',            value: fmtMoney(s.paidFees),  sub: `نسبة ${collectionRate}%`, color: 'success' },
          { label: 'المتبقي',           value: fmtMoney(s.remainingFees), sub: 'جنيه',          color: 'danger' },
          { label: 'إجمالي المصاريف',   value: fmtMoney(s.totalExpenses), sub: 'جنيه',         color: 'danger' },
          { label: 'الجلسات القادمة',   value: s.upcomingSessions,   sub: 'خلال 7 أيام',        color: '' },
          { label: 'المهام المعلقة',    value: s.pendingTasks,        sub: 'تحتاج متابعة',       color: 'purple' },
        ].map(item => (
          <div className={`stat-card ${item.color}`} key={item.label}>
            <div className="stat-label">{item.label}</div>
            <div className="stat-value">{item.value ?? '—'}</div>
            <div className="stat-sub">{item.sub}</div>
          </div>
        ))}
      </div>

      {/* Profit summary bar */}
      <div style={{ background: 'var(--navy)', borderRadius: 'var(--radius)', padding: '16px 22px', marginBottom: '22px', display: 'flex', gap: '32px', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '3px' }}>صافي الربح</div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: 'var(--gold)' }}>{fmtMoney(netProfit)} ج</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '5px' }}>
            <span>نسبة التحصيل</span><span>{collectionRate}%</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${collectionRate}%` }}/></div>
        </div>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>إيرادات</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#27AE60' }}>+{fmtMoney(s.paidFees)}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>مصاريف</div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#E74C3C' }}>-{fmtMoney(s.totalExpenses)}</div>
          </div>
        </div>
      </div>

      {/* Charts + Sessions + Alerts */}
      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header"><span className="card-title">الإيرادات مقابل المصاريف</span><span className="text-muted">آخر 5 أشهر</span></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthData} barGap={4}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'Cairo' }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v/1000}k`} />
                <Tooltip formatter={(v, n) => [fmtMoney(v) + ' ج', n === 'fees' ? 'أتعاب' : 'مصاريف']} />
                <Bar dataKey="fees" fill="#C9A84C" radius={[4,4,0,0]} name="أتعاب" />
                <Bar dataKey="expenses" fill="#E8D5A3" radius={[4,4,0,0]} name="مصاريف" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">توزيع أنواع القضايا</span></div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <PieChart width={160} height={160}>
              <Pie data={caseTypeData} cx={75} cy={75} innerRadius={45} outerRadius={72} dataKey="value" paddingAngle={3}>
                {caseTypeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
            </PieChart>
            <div style={{ flex: 1 }}>
              {caseTypeData.map((item, i) => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '7px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: PIE_COLORS[i], flexShrink: 0 }}/>
                  <span style={{ fontSize: '12px', flex: 1 }}>{item.name}</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--navy)' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Upcoming sessions */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📅 الجلسات القادمة</span>
            <span className="badge badge-gold">{sessions?.length || 0} جلسات</span>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            {sessions?.map(session => (
              <div className="session-card" key={session._id}>
                <div className="session-date-box">
                  <div className="day">{fmtDate(session.date).split(' ')[0]}</div>
                  <div className="month">{fmtDate(session.date).split(' ')[1]}</div>
                </div>
                <div className="session-info">
                  <div className="case-name">قضية {session.case?.caseNumber}/{session.case?.year} - {session.case?.client?.name}</div>
                  <div className="court-name">{session.case?.court}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔔 التنبيهات والإشعارات</span>
            <span className="badge badge-danger">{alerts?.length || 0}</span>
          </div>
          <div className="card-body" style={{ padding: '8px 20px' }}>
            {alerts?.map((alert, i) => (
              <div className="alert-item" key={i}>
                <div className="alert-dot" style={{ background: alertColors[alert.type] }}/>
                <div className="alert-text">{alert.message}</div>
                <div className="alert-time">{fmtDate(alert.date)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
