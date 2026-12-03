import { useState, useMemo } from 'react';
import { Building2, GitBranch, RefreshCw } from 'lucide-react';
import { RoadmapData } from './types';
import roadmapData from './data/roadmap.json';
import Sidebar from './components/Sidebar';
import ClientDetail from './components/ClientDetail';

const data = roadmapData as unknown as RoadmapData;

export default function App() {
  const [selectedClientId, setSelectedClientId] = useState<string | null>('c1');

  const selectedClient = useMemo(
    () => data.clients.find(c => c.id === selectedClientId) || null,
    [selectedClientId]
  );

  const lastSync = new Date(data.meta.last_sync);

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        clients={data.clients}
        holdings={data.holdings}
        selectedClientId={selectedClientId}
        onSelectClient={setSelectedClientId}
      />

      {/* Main content */}
      {selectedClient ? (
        <ClientDetail client={selectedClient} data={data} />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Building2 className="w-12 h-12 text-gray-700 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Выберите клиента из списка</p>
            <p className="text-[11px] text-gray-600 mt-1">или используйте поиск</p>
          </div>
        </div>
      )}

      {/* Status bar */}
      <div className="fixed bottom-0 left-0 right-0 h-5 bg-gray-950 border-t border-gray-800 flex items-center px-3 text-[10px] text-gray-500 z-50">
        <div className="flex items-center gap-1">
          <GitBranch className="w-3 h-3" />
          <span>{data.meta.git_branch}</span>
        </div>
        <span className="mx-2 text-gray-700">|</span>
        <div className="flex items-center gap-1">
          <RefreshCw className="w-3 h-3" />
          <span>Синхронизация: {lastSync.toLocaleDateString('ru-RU')} {lastSync.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <span className="mx-2 text-gray-700">|</span>
        <span>Клиентов: {data.clients.length}</span>
        <span className="mx-2 text-gray-700">|</span>
        <span>Холдингов: {data.holdings.length}</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          Локально
        </span>
      </div>
    </div>
  );
}
