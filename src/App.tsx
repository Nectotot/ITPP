import { useMemo, useState } from 'react';
import { Layout } from './components/Layout';
import { ComputersView } from './components/ComputersView';
import { IssuesView } from './components/IssuesView';
import {
  ClassroomsView,
  MaintenanceLogView,
  ReportsView,
  SettingsView,
} from './components/SecondaryViews';
import { INITIAL_COMPUTERS } from './data/mockComputers';
import { Computer, NavSection, PcStatus } from './types';

export default function App() {
  const [computers] = useState<Computer[]>(INITIAL_COMPUTERS);
  const [activeSection, setActiveSection] = useState<NavSection>('computers');
  const [searchQuery, setSearchQuery] = useState('');
  const [classroomFilter, setClassroomFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<PcStatus | 'ALL'>('ALL');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedPcId, setSelectedPcId] = useState<string | null>(null);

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

  return (
    <Layout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      openIssuesCount={openIssuesCount}
      onAddPc={() => undefined}
      onExportExcel={() => undefined}
    >
      {activeSection === 'computers' && (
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

      {activeSection === 'settings' && <SettingsView />}
    </Layout>
  );
}
