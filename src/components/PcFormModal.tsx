import React, { useState } from 'react';
import { X, Monitor, AlertCircle } from 'lucide-react';
import { Computer, PcStatus } from '../types';

export interface PcFormValues {
  inventoryNumber: string;
  name: string;
  classroom: string;
  status: PcStatus;
  cpu: string;
  ram: string;
  storage: string;
  os: string;
  notes: string;
}

interface PcFormModalProps {
  initialPc?: Computer | null;
  onClose: () => void;
  onSave: (values: PcFormValues) => void;
}

const STATUSES: PcStatus[] = [
  'Исправен',
  'Требует ремонта',
  'На обслуживании',
  'Списан',
];

export const PcFormModal: React.FC<PcFormModalProps> = ({
  initialPc,
  onClose,
  onSave,
}) => {
  const [inventoryNumber, setInventoryNumber] = useState(initialPc?.inventoryNumber ?? '');
  const [name, setName] = useState(initialPc?.name ?? '');
  const [classroom, setClassroom] = useState(initialPc?.classroom ?? 'Ауд. 301');
  const [status, setStatus] = useState<PcStatus>(initialPc?.status ?? 'Исправен');
  const [cpu, setCpu] = useState(initialPc?.cpu ?? '');
  const [ram, setRam] = useState(initialPc?.ram ?? '');
  const [storage, setStorage] = useState(initialPc?.storage ?? '');
  const [os, setOs] = useState(initialPc?.os ?? 'Windows 11 Pro Education');
  const [notes, setNotes] = useState(initialPc?.notes ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!inventoryNumber.trim()) nextErrors.inventoryNumber = 'Укажите инвентарный номер';
    if (!name.trim()) nextErrors.name = 'Укажите имя компьютера';
    if (!classroom.trim()) nextErrors.classroom = 'Укажите аудиторию';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      inventoryNumber: inventoryNumber.trim(),
      name: name.trim(),
      classroom: classroom.trim(),
      status,
      cpu: cpu.trim() || 'Не указан',
      ram: ram.trim() || 'Не указано',
      storage: storage.trim() || 'Не указан',
      os: os.trim() || 'Не указана',
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Monitor className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {initialPc ? `Редактирование ${initialPc.name}` : 'Добавить новый компьютер'}
            </h2>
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
              Заполните обязательные поля карточки компьютера.
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Инвентарный номер <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={inventoryNumber}
                onChange={(e) => {
                  setInventoryNumber(e.target.value);
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.inventoryNumber;
                    return copy;
                  });
                }}
                placeholder="INV-2026-0305"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.inventoryNumber
                    ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.inventoryNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.inventoryNumber}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Имя ПК <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.name;
                    return copy;
                  });
                }}
                placeholder="ПК-301-05"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Аудитория <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={classroom}
                onChange={(e) => {
                  setClassroom(e.target.value);
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.classroom;
                    return copy;
                  });
                }}
                placeholder="Ауд. 301"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.classroom
                    ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.classroom && (
                <p className="mt-1 text-xs text-rose-600">{errors.classroom}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Статус
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PcStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Процессор
              </label>
              <input
                type="text"
                value={cpu}
                onChange={(e) => setCpu(e.target.value)}
                placeholder="Intel Core i5-12400"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                ОЗУ
              </label>
              <input
                type="text"
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                placeholder="16 ГБ DDR4"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Накопитель
              </label>
              <input
                type="text"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                placeholder="512 ГБ NVMe SSD"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Операционная система
              </label>
              <input
                type="text"
                value={os}
                onChange={(e) => setOs(e.target.value)}
                placeholder="Windows 11 Pro Education"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Примечание
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Дополнительная информация об установленном ПО или расположении ПК"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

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
              Сохранить ПК
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
