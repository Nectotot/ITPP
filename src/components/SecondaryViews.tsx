import React from 'react';
import {
  Building2,
  Wrench,
  BarChart3,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Archive,
  Monitor,
} from 'lucide-react';
import { Computer, PcStatus } from '../types';
import { StatusBadge, formatRuDate } from './StatusBadge';

export const ClassroomsView: React.FC<{
  computers: Computer[];
  onOpenClassroom: (room: string) => void;
}> = ({ computers, onOpenClassroom }) => {
  const rooms = Array.from(new Set(computers.map((c) => c.classroom))).sort();

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {rooms.map((room) => {
          const list = computers.filter((c) => c.classroom === room);
          const ok = list.filter((c) => c.status === 'Исправен').length;
          const broken = list.filter((c) => c.status === 'Требует ремонта').length;
          const service = list.filter((c) => c.status === 'На обслуживании').length;
          const archived = list.filter((c) => c.status === 'Списан').length;

          return (
            <button
              key={room}
              type="button"
              onClick={() => onOpenClassroom(room)}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-blue-400 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-slate-900">{room}</div>
                    <div className="text-xs text-slate-500">Всего ПК: {list.length}</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-emerald-700">
                  Исправны: <strong>{ok}</strong>
                </div>
                <div className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-rose-700">
                  Ремонт: <strong>{broken}</strong>
                </div>
                <div className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-800">
                  На ТО: <strong>{service}</strong>
                </div>
                <div className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-600">
                  Списаны: <strong>{archived}</strong>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const MaintenanceLogView: React.FC<{
  computers: Computer[];
  onOpenPc: (pcId: string) => void;
}> = ({ computers, onOpenPc }) => {
  const entries = computers
    .flatMap((pc) =>
      pc.maintenanceHistory.map((rec) => ({ pc, rec })),
    )
    .sort((a, b) => b.rec.date.localeCompare(a.rec.date));

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-6">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3.5 text-sm font-semibold text-slate-800">
          <Wrench className="h-4 w-4 text-blue-600" />
          Все записи об обслуживании ({entries.length})
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Дата</th>
                <th className="px-4 py-3">ПК / Аудитория</th>
                <th className="px-4 py-3">Тип работ</th>
                <th className="px-4 py-3">Описание выполненных работ</th>
                <th className="px-4 py-3">Исполнитель</th>
                <th className="px-4 py-3">Статус после ТО</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map(({ pc, rec }) => (
                <tr
                  key={rec.id}
                  onClick={() => onOpenPc(pc.id)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-4 py-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                    {formatRuDate(rec.date)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-blue-700">{pc.name}</div>
                    <div className="text-xs text-slate-500">{pc.classroom}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">
                    {rec.type}
                  </td>
                  <td className="max-w-md px-4 py-3 text-xs leading-relaxed text-slate-700">
                    {rec.description}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">{rec.performer}</td>
                  <td className="px-4 py-3">
                    {rec.resultingStatus ? <StatusBadge status={rec.resultingStatus} /> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const ReportsView: React.FC<{ computers: Computer[] }> = ({ computers }) => {
  const total = computers.length;
  const statuses: PcStatus[] = [
    'Исправен',
    'Требует ремонта',
    'На обслуживании',
    'Списан',
  ];
  const counts = statuses.map((status) => ({
    status,
    count: computers.filter((c) => c.status === status).length,
  }));
  const totalRecords = computers.reduce((sum, c) => sum + c.maintenanceHistory.length, 0);
  const openIssues = computers.reduce(
    (sum, c) => sum + c.issues.filter((i) => i.status === 'Открыта').length,
    0,
  );

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Всего ПК в реестре
            <Monitor className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{total}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Исправно
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {counts.find((x) => x.status === 'Исправен')?.count ?? 0}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Открытых неисправностей
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600">{openIssues}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            Записей об обслуживании
            <Archive className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalRecords}</div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <BarChart3 className="h-4 w-4 text-blue-600" />
          Распределение компьютеров по статусам
        </div>
        <div className="space-y-3">
          {counts.map(({ status, count }) => {
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <StatusBadge status={status} />
                  <span className="font-medium text-slate-700">
                    {count} шт. ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const SettingsView: React.FC<{
  onResetDemoData?: () => void;
}> = ({ onResetDemoData }) => (
  <div className="flex-1 overflow-auto p-6">
    <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Локальное хранилище данных</h2>
      <p className="mt-1.5 text-sm text-slate-600">
        Все изменения в реестре компьютеров, история обслуживания и заявки хранятся в
        браузере (localStorage). Вы можете вернуть исходный набор демонстрационных данных
        для повторного тестирования сценариев.
      </p>
      {onResetDemoData && (
        <button
          type="button"
          onClick={onResetDemoData}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
        >
          <RotateCcw className="h-4 w-4" />
          Сбросить данные к исходным
        </button>
      )}
    </div>
  </div>
);
