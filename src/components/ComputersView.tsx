import React from 'react';
import { Search, Filter, RotateCcw, AlertCircle, Monitor, ChevronRight } from 'lucide-react';
import { Computer, PcStatus } from '../types';
import { StatusBadge, formatRuDate } from './StatusBadge';

interface ComputersViewProps {
  computers: Computer[];
  allClassrooms: string[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  classroomFilter: string;
  onClassroomChange: (value: string) => void;
  statusFilter: PcStatus | 'ALL';
  onStatusChange: (value: PcStatus | 'ALL') => void;
  showArchived: boolean;
  onShowArchivedChange: (value: boolean) => void;
  selectedPcId: string | null;
  onSelectPc: (id: string) => void;
  onResetFilters: () => void;
}

const ALL_STATUSES: PcStatus[] = [
  'Исправен',
  'Требует ремонта',
  'На обслуживании',
  'Списан',
];

export const ComputersView: React.FC<ComputersViewProps> = ({
  computers,
  allClassrooms,
  searchQuery,
  onSearchChange,
  classroomFilter,
  onClassroomChange,
  statusFilter,
  onStatusChange,
  showArchived,
  onShowArchivedChange,
  selectedPcId,
  onSelectPc,
  onResetFilters,
}) => {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    classroomFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    showArchived;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-6">
      {/* Панель поиска и фильтров */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Поиск по имени ПК, инв. номеру или процессору..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              aria-label="Фильтр по аудитории"
              value={classroomFilter}
              onChange={(e) => onClassroomChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">Все аудитории</option>
              {allClassrooms.map((room) => (
                <option key={room} value={room}>
                  {room}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Фильтр по статусу"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as PcStatus | 'ALL')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">Все статусы</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => onShowArchivedChange(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Показать архив (списанные)
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Таблица компьютеров */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
          <span>
            Найдено компьютеров:{' '}
            <strong className="font-semibold text-slate-800">{computers.length}</strong>
          </span>
          <span>Нажмите на строку для просмотра карточки и истории ТО</span>
        </div>

        <div className="flex-1 overflow-auto">
          {computers.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center p-6 text-center">
              <Monitor className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                Компьютеры по заданным фильтрам не найдены
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Попробуйте изменить критерии поиска или сбросить фильтры.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Имя ПК</th>
                  <th className="px-4 py-3">Инв. номер</th>
                  <th className="px-4 py-3">Аудитория</th>
                  <th className="px-4 py-3">Конфигурация</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">Последнее ТО</th>
                  <th className="px-4 py-3 text-right">Детали</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {computers.map((pc) => {
                  const isSelected = pc.id === selectedPcId;
                  const openIssues = pc.issues.filter((i) => i.status === 'Открыта').length;
                  return (
                    <tr
                      key={pc.id}
                      onClick={() => onSelectPc(pc.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-blue-50/80 hover:bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{pc.name}</span>
                          {openIssues > 0 && (
                            <span
                              title={`Открытых заявок: ${openIssues}`}
                              className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-medium text-rose-700"
                            >
                              <AlertCircle className="h-3 w-3" />
                              {openIssues}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {pc.inventoryNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{pc.classroom}</td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-slate-800">{pc.cpu}</div>
                        <div className="text-xs text-slate-500">
                          {pc.ram} · {pc.storage}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={pc.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatRuDate(pc.lastMaintenanceDate)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600">
                          Открыть
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
