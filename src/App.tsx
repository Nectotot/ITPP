import { useState } from 'react';
import { Layout } from './components/Layout';
import { NavSection } from './types';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('computers');

  return (
    <Layout
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      openIssuesCount={0}
      onAddPc={() => undefined}
      onExportExcel={() => undefined}
    >
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-base font-semibold text-slate-800">
            Базовый каркас «УчетПК» готов
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Активный раздел: <span className="font-medium text-slate-700">{activeSection}</span>.
            На следующих итерациях будут подключены таблица компьютеров, фильтры, карточка ПК и формы обслуживания.
          </p>
        </div>
      </div>
    </Layout>
  );
}
