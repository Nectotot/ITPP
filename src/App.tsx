import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layout } from './components/Layout';
import { ComputersView } from './components/ComputersView';
import { IssuesView } from './components/IssuesView';
import { PcDetailsDrawer } from './components/PcDetailsDrawer';
import { MaintenanceFormValues, MaintenanceModal } from './components/MaintenanceModal';
import { PcFormModal, PcFormValues } from './components/PcFormModal';
import { IssueFormValues, IssueModal } from './components/IssueModal';
import { Toast, ToastMessage } from './components/Toast';
import {
  ClassroomsView,
  MaintenanceLogView,
  ReportsView,
  SettingsView,
} from './components/SecondaryViews';
import { Computer, IssueTicket, MaintenanceRecord, NavSection, PcStatus } from './types';
import { loadComputers, resetStoredComputers, saveComputers } from './utils/storage';
import { exportComputersToExcelCsv } from './utils/exportExcel';

export default function App() {
  const [computers, setComputers] = useState<Computer[]>(() => loadComputers());
  const [activeSection, setActiveSection] = useState<NavSection>('computers');
  const [searchQuery, setSearchQuery] = useState('');
  const [classroomFilter, setClassroomFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<PcStatus | 'ALL'>('ALL');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedPcId, setSelectedPcId] = useState<string | null>(null);

  const [maintenanceTarget, setMaintenanceTarget] = useState<Computer | null>(null);
  const [pcFormTarget, setPcFormTarget] = useState<Computer | null | undefined>(undefined);
  const [issueTarget, setIssueTarget] = useState<Computer | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((kind: ToastMessage['kind'], text: string) => {
    setToast({ id: String(Date.now()), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const commitComputers = useCallback(
    (updater: (prev: Computer[]) => Computer[]): boolean => {
      let savedOk = true;
      setComputers((prev) => {
        const next = updater(prev);
        savedOk = saveComputers(next);
        return savedOk ? next : prev;
      });
      if (!savedOk) {
        showToast(
          'error',
          'Ошибка записи в локальное хранилище (ROLLBACK). Введённые данные сохранены в форме.',
        );
      }
      return savedOk;
    },
    [showToast],
  );

  const allClassrooms = useMemo(
    () => Array.from(new Set(computers.map((c) => c.classroom))).sort(),
    [computers],
  );

  const openIssuesCount = useMemo(
    () =>
      computers.reduce(
        (sum, pc) => sum + pc.issues.filter((i) => i.status === 'Открыта').length,
        0,
      ),
    [computers],
  );

  const filteredComputers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return computers.filter((pc) => {
      if (!showArchived && statusFilter !== 'Списан' && pc.status === 'Списан') {
        return false;
      }
      if (classroomFilter !== 'ALL' && pc.classroom !== classroomFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && pc.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${pc.name} ${pc.inventoryNumber} ${pc.cpu} ${pc.classroom}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [computers, searchQuery, classroomFilter, statusFilter, showArchived]);

  const selectedPc = useMemo(
    () => computers.find((c) => c.id === selectedPcId) ?? null,
    [computers, selectedPcId],
  );

  const handleOpenPc = (pcId: string) => {
    const target = computers.find((c) => c.id === pcId);
    if (target?.status === 'Списан') {
      setShowArchived(true);
    }
    setActiveSection('computers');
    setSelectedPcId(pcId);
  };

  const handleOpenClassroom = (room: string) => {
    setClassroomFilter(room);
    setActiveSection('computers');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setClassroomFilter('ALL');
    setStatusFilter('ALL');
    setShowArchived(false);
  };

  const handleSaveMaintenance = (values: MaintenanceFormValues) => {
    if (!maintenanceTarget) return;
    const newRecord: MaintenanceRecord = {
      id: `m-${Date.now()}`,
      date: values.date,
      type: values.type,
      description: values.description,
      performer: values.performer,
      resultingStatus: values.newStatus,
    };

    const ok = commitComputers((prev) =>
      prev.map((pc) => {
        if (pc.id !== maintenanceTarget.id) return pc;
        const updatedIssues = values.closeOpenIssues
          ? pc.issues.map((issue) =>
              issue.status === 'Открыта' ? { ...issue, status: 'Закрыта' as const } : issue,
            )
          : pc.issues;

        return {
          ...pc,
          status: values.newStatus,
          lastMaintenanceDate: values.date,
          issues: updatedIssues,
          maintenanceHistory: [newRecord, ...pc.maintenanceHistory],
        };
      }),
    );

    if (ok) {
      const closedNote = values.closeOpenIssues ? ', открытая заявка закрыта' : '';
      showToast(
        'success',
        `Запись об обслуживании для ${maintenanceTarget.name} сохранена (статус: «${values.newStatus}»${closedNote}).`,
      );
      setMaintenanceTarget(null);
    }
  };

  const handleSavePc = (values: PcFormValues) => {
    if (pcFormTarget) {
      const ok = commitComputers((prev) =>
        prev.map((pc) =>
          pc.id === pcFormTarget.id ? { ...pc, ...values } : pc,
        ),
      );
      if (ok) {
        showToast('success', `Карточка компьютера ${values.name} обновлена.`);
        setPcFormTarget(undefined);
      }
    } else {
      const newPc: Computer = {
        id: `pc-${Date.now()}`,
        ...values,
        lastMaintenanceDate: null,
        issues: [],
        maintenanceHistory: [],
      };
      const ok = commitComputers((prev) => [newPc, ...prev]);
      if (ok) {
        setActiveSection('computers');
        setSelectedPcId(newPc.id);
        showToast('success', `Компьютер ${newPc.name} добавлен в реестр (${newPc.classroom}).`);
        setPcFormTarget(undefined);
      }
    }
  };

  const handleSaveIssue = (values: IssueFormValues) => {
    if (!issueTarget) return;
    const newIssue: IssueTicket = {
      id: `iss-${Date.now()}`,
      date: values.date,
      priority: values.priority,
      reporter: values.reporter,
      description: values.description,
      status: 'Открыта',
    };

    const ok = commitComputers((prev) =>
      prev.map((pc) => {
        if (pc.id !== issueTarget.id) return pc;
        return {
          ...pc,
          status: 'Требует ремонта',
          issues: [newIssue, ...pc.issues],
        };
      }),
    );

    if (ok) {
      showToast(
        'info',
        `Зафиксирована неисправность для ${issueTarget.name}. Уведомление отправлено системному администратору.`,
      );
      setIssueTarget(null);
    }
  };

  const handleDecommissionPc = (pc: Computer) => {
    const confirmed = window.confirm(
      `Оформить списание компьютера ${pc.name} (${pc.inventoryNumber}) и перенести его в архив?`,
    );
    if (!confirmed) return;

    const today = new Date().toISOString().slice(0, 10);
    const record: MaintenanceRecord = {
      id: `m-${Date.now()}`,
      date: today,
      type: 'Диагностика',
      description: 'Оформлено списание оборудования и перенос карточки ПК в архив.',
      performer: 'Системный администратор',
      resultingStatus: 'Списан',
    };

    const ok = commitComputers((prev) =>
      prev.map((item) => {
        if (item.id !== pc.id) return item;
        return {
          ...item,
          status: 'Списан',
          lastMaintenanceDate: today,
          issues: item.issues.map((i) => ({ ...i, status: 'Закрыта' as const })),
          maintenanceHistory: [record, ...item.maintenanceHistory],
        };
      }),
    );

    if (ok) {
      showToast('info', `Компьютер ${pc.name} списан и перенесён в архив.`);
    }
  };

  const handleExportExcel = () => {
    const listToExport =
      activeSection === 'computers' ? filteredComputers : computers;
    exportComputersToExcelCsv(listToExport);
    showToast(
      'success',
      `Выгружено записей в Excel (CSV): ${listToExport.length}.`,
    );
  };

  const handleResetDemoData = () => {
    const initial = resetStoredComputers();
    setComputers(initial);
    setSelectedPcId(null);
    handleResetFilters();
    showToast('info', 'Данные сброшены к исходному демонстрационному набору.');
  };

  return (
    <Layout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      openIssuesCount={openIssuesCount}
      onAddPc={() => setPcFormTarget(null)}
      onExportExcel={handleExportExcel}
    >
      {activeSection === 'computers' && (
        <>
          <ComputersView
            computers={filteredComputers}
            allClassrooms={allClassrooms}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            classroomFilter={classroomFilter}
            onClassroomChange={setClassroomFilter}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            showArchived={showArchived}
            onShowArchivedChange={setShowArchived}
            selectedPcId={selectedPcId}
            onSelectPc={setSelectedPcId}
            onResetFilters={handleResetFilters}
          />
          {selectedPc && (
            <PcDetailsDrawer
              pc={selectedPc}
              onClose={() => setSelectedPcId(null)}
              onAddMaintenance={(pc) => setMaintenanceTarget(pc)}
              onEditPc={(pc) => setPcFormTarget(pc)}
              onReportIssue={(pc) => setIssueTarget(pc)}
              onDecommissionPc={handleDecommissionPc}
            />
          )}
        </>
      )}

      {activeSection === 'classrooms' && (
        <ClassroomsView
          computers={computers}
          onOpenClassroom={handleOpenClassroom}
        />
      )}

      {activeSection === 'maintenance' && (
        <MaintenanceLogView computers={computers} onOpenPc={handleOpenPc} />
      )}

      {activeSection === 'issues' && (
        <IssuesView computers={computers} onOpenPc={handleOpenPc} />
      )}

      {activeSection === 'reports' && <ReportsView computers={computers} />}

      {activeSection === 'settings' && (
        <SettingsView onResetDemoData={handleResetDemoData} />
      )}

      {maintenanceTarget && (
        <MaintenanceModal
          pc={maintenanceTarget}
          onClose={() => setMaintenanceTarget(null)}
          onSave={handleSaveMaintenance}
        />
      )}

      {pcFormTarget !== undefined && (
        <PcFormModal
          initialPc={pcFormTarget}
          onClose={() => setPcFormTarget(undefined)}
          onSave={handleSavePc}
        />
      )}

      {issueTarget && (
        <IssueModal
          pc={issueTarget}
          onClose={() => setIssueTarget(null)}
          onSave={handleSaveIssue}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </Layout>
  );
}
