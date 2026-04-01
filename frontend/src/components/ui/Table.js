import React from 'react';

export default function Table({ columns, data, loading, emptyMessage = 'لا توجد بيانات' }) {
  if (loading) return <div className="page-loader"><div className="spinner"/></div>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}</tr></thead>
        <tbody>
          {!data?.length
            ? <tr><td colSpan={columns.length} style={{textAlign:'center',padding:'40px',color:'var(--text-muted)'}}>{emptyMessage}</td></tr>
            : data.map((row, i) => <tr key={row._id || i}>{columns.map(c => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}</tr>)
          }
        </tbody>
      </table>
    </div>
  );
}
