import React from 'react';
import { IssuePriority, PcStatus } from '../types';

const STATUS_STYLES: Record<PcStatus, string> = {
  Исправен: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  'Требует ремонта': 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  'На обслуживании': 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20',
  Списан: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20',
};

const PRIORITY_STYLES: Record<IssuePriority, string> = {
  Высокий: 'bg-rose-100 text-rose-800 border border-rose-200',
  Средний: 'bg-amber-100 text-amber-800 border border-amber-200',
  Низкий: 'bg-sky-100 text-sky-800 border border-sky-200',
};

export const StatusBadge: React.FC<{ status: PcStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
  >
    {status}
  </span>
);

export const PriorityBadge: React.FC<{ priority: IssuePriority }> = ({ priority }) => (
  <span
    className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${PRIORITY_STYLES[priority]}`}
  >
    {priority}
  </span>
);

export function formatRuDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}
