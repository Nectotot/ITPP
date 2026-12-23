import React, { useState } from 'react';
import { X, Wrench, AlertCircle } from 'lucide-react';
import { Computer, MaintenanceType, PcStatus } from '../types';

export interface MaintenanceFormValues {
  date: string;
  type: MaintenanceType;
  performer: string;
  newStatus: PcStatus;
  description: string;
  closeOpenIssues: boolean;
}

interface MaintenanceModalProps {
  pc: Computer;
  onClose: () => void;
  onSave: (values: MaintenanceFormValues) => void;
}

const MAINTENANCE_TYPES: MaintenanceType[] = [
  'Ремонт',
  'Плановое ТО',
  'Диагностика',
  'Замена комплектующих',
];

const STATUS_OPTIONS: PcStatus[] = [
  'Исправен',
  'На обслуживании',
  'Требует ремонта',
  'Списан',
];

export const MaintenanceModal: React.FC<MaintenanceModalProps> = ({
  pc,
  onClose,
  onSave,
}) => {
  const hasOpenIssues = pc.issues.some((i) => i.status === 'Открыта');
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [type, setType] = useState<MaintenanceType>(hasOpenIssues ? 'Ремонт' : 'Плановое ТО');
  const [performer, setPerformer] = useState('Иванов А.С.');
  const [newStatus, setNewStatus] = useState<PcStatus>('Исправен');
  const [description, setDescription] = useState('');
  const [closeOpenIssues, setCloseOpenIssues] = useState(hasOpenIssues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!date.trim()) nextErrors.date = 'Укажите дату обслуживания';
    if (!performer.trim()) nextErrors.performer = 'Укажите исполнителя работ';
    if (!description.trim()) nextErrors.description = 'Опишите выполненные работы';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      date,
      type,
      performer: performer.trim(),
      newStatus,
      description: description.trim(),
      closeOpenIssues: hasOpenIssues && closeOpenIssues,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Добавить запись об обслуживании
              </h2>
              <p className="text-xs text-slate-500">
                {pc.name} · {pc.classroom} ({pc.inventoryNumber})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {Object.keys(errors).length > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Заполните все обязательные поля перед сохранением.
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Дата <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.date;
                    return copy;
                  });
                }}
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.date
                    ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Тип работ
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MaintenanceType)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {MAINTENANCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Исполнитель <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={performer}
                onChange={(e) => {
                  setPerformer(e.target.value);
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.performer;
                    return copy;
                  });
                }}
                placeholder="Например: Иванов А.С."
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.performer
                    ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.performer && (
                <p className="mt-1 text-xs text-rose-600">{errors.performer}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Новый статус ПК
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as PcStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Описание выполненных работ <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((prev) => {
                  const copy = { ...prev };
                  delete copy.description;
                  return copy;
                });
              }}
              placeholder="Например: Замена блока питания 500W, проверка запуска и стресс-тест."
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
            )}
          </div>

          {hasOpenIssues && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
              <input
                type="checkbox"
                checked={closeOpenIssues}
                onChange={(e) => setCloseOpenIssues(e.target.checked)}
                className="h-4 w-4 rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
              />
              Закрыть открытую заявку на ремонт по этому ПК
            </label>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Сохранить запись
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
