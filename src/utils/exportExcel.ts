import { Computer } from '../types';
import { formatRuDate } from '../components/StatusBadge';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportComputersToExcelCsv(computers: Computer[]): void {
  const headers = [
    'Имя ПК',
    'Инвентарный номер',
    'Аудитория',
    'Статус',
    'Процессор',
    'ОЗУ',
    'Накопитель',
    'ОС',
    'Последнее ТО',
    'Открытых заявок',
    'Записей ТО',
    'Примечание',
  ];

  const rows = computers.map((pc) => [
    pc.name,
    pc.inventoryNumber,
    pc.classroom,
    pc.status,
    pc.cpu,
    pc.ram,
    pc.storage,
    pc.os,
    formatRuDate(pc.lastMaintenanceDate),
    String(pc.issues.filter((i) => i.status === 'Открыта').length),
    String(pc.maintenanceHistory.length),
    pc.notes,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(';'))
      .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `uchet-pk-report-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
