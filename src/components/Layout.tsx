import React from 'react';
import {
  Monitor,
  Building2,
  Wrench,
  AlertTriangle,
  BarChart3,
  Settings,
  Plus,
  Download,
  UserCheck,
} from 'lucide-react';
import { NavSection } from '../types';

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  openIssuesCount: number;
  onAddPc: () => void;
  onExportExcel: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'computers', label: 'Компьютеры', icon: Monitor },
  { id: 'classrooms', label: 'Аудитории', icon: Building2 },
  { id: 'maintenance', label: 'Обслуживание', icon: Wrench },
  { id: 'issues', label: 'Неисправности', icon: AlertTriangle },
  { id: 'reports', label: 'Отчёты', icon: BarChart3 },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

const SECTION_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  computers: {
    title: 'Компьютеры',
    subtitle: 'Реестр оборудования в учебных аудиториях',
  },
  classrooms: {
    title: 'Аудитории',
    subtitle: 'Сводка по компьютерным классам',
  },
  maintenance: {
    title: 'Обслуживание',
    subtitle: 'Общий журнал технического обслуживания и ремонтов',
  },
  issues: {
    title: 'Неисправности и заявки на ремонт',
    subtitle: 'Открытые поломки и инциденты по аудиториям',
  },
  reports: {
    title: 'Отчёты',
    subtitle: 'Аналитика состояния компьютерного парка вуза',
  },
  settings: {
    title: 'Настройки',
    subtitle: 'Параметры приложения и управление локальными данными',
  },
};

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onSelectSection,
  openIssuesCount,
  onAddPc,
  onExportExcel,
  children,
}) => {
  const headerInfo = SECTION_TITLES[activeSection];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900">
      {/* Боковое меню навигации */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-900 text-slate-100">
        <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Monitor className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-white">УчетПК</div>
            <div className="text-xs text-slate-400">АИС администратора вуза</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </span>
                {id === 'issues' && openIssuesCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {openIssuesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-800/70 px-3 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-blue-400">
              <UserCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                Системный администратор
              </div>
              <div className="truncate text-[11px] text-slate-400">
                Отдел ИТ-поддержки
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Основная область */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Верхняя панель инструментов */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">{headerInfo.title}</h1>
            <p className="text-xs text-slate-500">{headerInfo.subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExportExcel}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-emerald-600" />
              Экспорт в Excel
            </button>
            <button
              type="button"
              onClick={onAddPc}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Добавить ПК
            </button>
          </div>
        </header>

        {/* Рабочий контент */}
        <main className="relative flex min-h-0 flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
