import React from 'react';

const variants = {
  'نشطة': 'success', 'نشط': 'success', 'حاضر': 'success', 'completed': 'success', 'منتهية': 'success',
  'قيد النظر': 'warning', 'pending': 'warning', 'معلقة': 'warning', 'متوقف': 'warning',
  'محجوزة': 'danger', 'غائب': 'danger', 'inprogress': 'info', 'جارية': 'info',
  'مغلقة': 'gray', 'مكسوبة': 'success', 'مخسورة': 'danger',
};

const labels = { pending: 'معلقة', inprogress: 'جارية', completed: 'منتهية', high: 'عالية', medium: 'متوسطة', low: 'منخفضة' };

export default function Badge({ value, variant }) {
  const v = variant || variants[value] || 'gray';
  const label = labels[value] || value;
  return <span className={`badge badge-${v}`}>{label}</span>;
}
