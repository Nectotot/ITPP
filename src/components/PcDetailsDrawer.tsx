import React from 'react';
import {
  X,
  Cpu,
  HardDrive,
  MemoryStick,
  Laptop,
  Wrench,
  Edit3,
  AlertTriangle,
  Archive,
  Clock,
  FileText,
  Plus,
} from 'lucide-react';
import { Computer } from '../types';
import { PriorityBadge, StatusBadge, formatRuDate } from './StatusBadge';

interface PcDetailsDrawerProps {
  pc: Computer;
  onClose: () => void;
  onAddMaintenance: (pc: Computer) => void;
  onEditPc: (pc: Computer) => void;
  onReportIssue: (pc: Computer) => void;
  onDecommissionPc: (pc: Computer) => void;
}

export const PcDetailsDrawer: React.FC<PcDetailsDrawerProps> = ({
  pc,
  onClose,
  onAddMaintenance,
  onEditPc,
  onReportIssue,
  onDecommissionPc,
}) => {
  const openIssues = pc.issues.filter((i) => i.status === 'Открыта');

  return (
    <aside className="flex h-full w-[420px] shrink-0 flex-col border-l border-slate-200 bg-white shadow-xl">
      {/* Заголовок панели */}
      <div className="flex items-start justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h2 className="truncate text-lg font-bold text-slate-900">{pc.name}</h2>
            <StatusBadge status={pc.status} />
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono">{pc.inventoryNumber}</span>
            <span>•</span>
            <span className="font-medium text-slate-700">{pc.classroom}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть панель деталей"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Быстрые кнопки действий */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 px-5 py-3">
        <button
          type="button"
          onClick={() => onAddMaintenance(pc)}
          disabled={pc.status === 'Списан'}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Wrench className="h-3.5 w-3.5" />
          + Добавить обслуживание
        </button>
        <button
          type="button"
          onClick={() => onEditPc(pc)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Редактировать
        </button>
        {pc.status !== 'Списан' && (
          <button
            type="button"
            onClick={() => onDecommissionPc(pc)}
            title="Оформить списание ПК"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <Archive className="h-3.5 w-3.5" />
            Списать
          </button>
        )}
      </div>

      {/* Контент панели */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* Характеристики оборудования */}
        <section>
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Характеристики оборудования
          </h3>
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
            <div className="flex items-start gap-2.5">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-slate-500">Процессор</div>
                <div className="font-medium text-slate-900">{pc.cpu || '—'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MemoryStick className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-slate-500">Оперативная память</div>
                <div className="font-medium text-slate-900">{pc.ram || '—'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-slate-500">Накопитель</div>
                <div className="font-medium text-slate-900">{pc.storage || '—'}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Laptop className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <div className="text-slate-500">Операционная система</div>
                <div className="font-medium text-slate-900">{pc.os || '—'}</div>
              </div>
            </div>
            {pc.notes && (
              <div className="flex items-start gap-2.5 border-t border-slate-200 pt-2">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <div className="text-slate-500">Примечание</div>
                  <div className="leading-relaxed text-slate-800">{pc.notes}</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Открытые заявки на ремонт */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              Открытые неисправности ({openIssues.length})
            </h3>
            {pc.status !== 'Списан' && (
              <button
                type="button"
                onClick={() => onReportIssue(pc)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Зафиксировать
              </button>
            )}
          </div>

          {openIssues.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-3 text-center text-xs text-slate-500">
              Открытых заявок на ремонт нет
            </div>
          ) : (
            <div className="space-y-2.5">
              {openIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <PriorityBadge priority={issue.priority} />
                    <span className="text-slate-500">от {formatRuDate(issue.date)}</span>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-800">{issue.description}</p>
                  <div className="mt-1.5 text-[11px] text-slate-500">
                    Заявитель: {issue.reporter}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* История обслуживания */}
        <section>
          <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            История обслуживания ({pc.maintenanceHistory.length})
          </h3>

          {pc.maintenanceHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-3 text-center text-xs text-slate-500">
              Записей об обслуживании пока нет
            </div>
          ) : (
            <div className="space-y-2.5">
              {pc.maintenanceHistory.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{rec.type}</span>
                    <span className="text-slate-500">{formatRuDate(rec.date)}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-slate-700">{rec.description}</p>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                    <span>Исполнитель: {rec.performer}</span>
                    {rec.resultingStatus && <StatusBadge status={rec.resultingStatus} />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
};
