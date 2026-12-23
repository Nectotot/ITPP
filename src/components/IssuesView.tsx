import React from 'react';
import { AlertTriangle, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Computer, IssuePriority } from '../types';
import { PriorityBadge, StatusBadge, formatRuDate } from './StatusBadge';

interface IssuesViewProps {
  computers: Computer[];
  onOpenPc: (pcId: string) => void;
}

const PRIORITY_ORDER: Record<IssuePriority, number> = {
  Высокий: 0,
  Средний: 1,
  Низкий: 2,
};

export const IssuesView: React.FC<IssuesViewProps> = ({ computers, onOpenPc }) => {
  const openTickets = computers
    .flatMap((pc) =>
      pc.issues
        .filter((issue) => issue.status === 'Открыта')
        .map((issue) => ({ pc, issue })),
    )
    .sort((a, b) => {
      const pDiff = PRIORITY_ORDER[a.issue.priority] - PRIORITY_ORDER[b.issue.priority];
      if (pDiff !== 0) return pDiff;
      return b.issue.date.localeCompare(a.issue.date);
    });

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-6">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <AlertTriangle className="h-4 w-4 text-rose-500" />
            Открытые заявки на ремонт ({openTickets.length})
          </div>
          <span className="text-xs text-slate-500">
            Отсортировано по приоритету и дате обращения
          </span>
        </div>

        <div className="flex-1 overflow-auto">
          {openTickets.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center p-6 text-center">
              <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-500" />
              <p className="text-sm font-semibold text-slate-800">
                Открытых неисправностей нет
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Все заявки на ремонт успешно обработаны и закрыты.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Приоритет</th>
                  <th className="px-4 py-3">Дата</th>
                  <th className="px-4 py-3">ПК и аудитория</th>
                  <th className="px-4 py-3">Статус ПК</th>
                  <th className="px-4 py-3">Описание неисправности</th>
                  <th className="px-4 py-3">Заявитель</th>
                  <th className="px-4 py-3 text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {openTickets.map(({ pc, issue }) => (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={issue.priority} />
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {formatRuDate(issue.date)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{pc.name}</div>
                      <div className="text-xs text-slate-500">{pc.classroom}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={pc.status} />
                    </td>
                    <td className="max-w-md px-4 py-3.5 text-xs leading-relaxed text-slate-700">
                      {issue.description}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {issue.reporter}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenPc(pc.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                      >
                        Открыть ПК
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
