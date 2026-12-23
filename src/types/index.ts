export type PcStatus =
  | 'Исправен'
  | 'Требует ремонта'
  | 'На обслуживании'
  | 'Списан';

export type MaintenanceType =
  | 'Плановое ТО'
  | 'Ремонт'
  | 'Диагностика'
  | 'Замена комплектующих';

export type IssuePriority = 'Высокий' | 'Средний' | 'Низкий';

export type NavSection =
  | 'computers'
  | 'classrooms'
  | 'maintenance'
  | 'issues'
  | 'reports'
  | 'settings';

export interface MaintenanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  type: MaintenanceType;
  description: string;
  performer: string;
  resultingStatus?: PcStatus;
}

export interface IssueTicket {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  priority: IssuePriority;
  reporter: string;
  status: 'Открыта' | 'Закрыта';
}

export interface Computer {
  id: string;
  inventoryNumber: string;
  name: string;
  classroom: string;
  status: PcStatus;
  cpu: string;
  ram: string;
  storage: string;
  os: string;
  notes: string;
  lastMaintenanceDate: string | null;
  issues: IssueTicket[];
  maintenanceHistory: MaintenanceRecord[];
}
