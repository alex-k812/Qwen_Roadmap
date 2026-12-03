import { useState, useMemo } from 'react';
import { Search, Building2, ChevronRight, AlertTriangle, Shield } from 'lucide-react';
import { Client, Holding } from '../types';

interface SidebarProps {
  clients: Client[];
  holdings: Holding[];
  selectedClientId: string | null;
  onSelectClient: (id: string) => void;
}

export default function Sidebar({ clients, holdings, selectedClientId, onSelectClient }: SidebarProps) {
  const [search, setSearch] = useState('');
  const [holdingFilter, setHoldingFilter] = useState<string | null>(null);

  const holdingMap = useMemo(() => {
    const map = new Map<string, Holding>();
    holdings.forEach(h => map.set(h.id, h));
    return map;
  }, [holdings]);

  const filteredClients = useMemo(() => {
    let result = clients;
    if (holdingFilter) {
      result = result.filter(c => c.holding_id === holdingFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.tags.some((t: string) => t.toLowerCase().includes(q)) ||
        c.description.toLowerCase().includes(q)
      );
    }
    return result;
  }, [clients, holdingFilter, search]);

  const priorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <Shield className="w-3 h-3 text-red-400" />;
      case 'medium': return <AlertTriangle className="w-3 h-3 text-amber-400" />;
      default: return null;
    }
  };

  return (
    <aside className="w-72 bg-gray-900 border-r border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-sm font-bold text-white">RoadMap</h1>
          <span className="text-[10px] text-gray-500 ml-auto">v1.0</span>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <input
            type="text"
            placeholder="Поиск клиента..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded pl-7 pr-2 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Holding filter */}
        <div className="flex flex-wrap gap-1 mt-2">
          <button
            onClick={() => setHoldingFilter(null)}
            className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
              holdingFilter === null ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Все
          </button>
          {holdings.map(h => (
            <button
              key={h.id}
              onClick={() => setHoldingFilter(h.id === holdingFilter ? null : h.id)}
              className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
                holdingFilter === h.id ? 'text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
              style={holdingFilter === h.id ? { backgroundColor: h.color } : {}}
            >
              {h.short_name}
            </button>
          ))}
        </div>
      </div>

      {/* Client list */}
      <div className="flex-1 overflow-y-auto">
        {filteredClients.map(client => {
          const holding = holdingMap.get(client.holding_id);
          const isSelected = client.id === selectedClientId;
          return (
            <button
              key={client.id}
              onClick={() => onSelectClient(client.id)}
              className={`w-full text-left px-3 py-2 border-b border-gray-800 transition-colors group ${
                isSelected ? 'bg-gray-800 border-l-2 border-l-blue-500' : 'hover:bg-gray-800/50 border-l-2 border-l-transparent'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {priorityIcon(client.priority)}
                <span className="text-xs font-medium text-gray-200 truncate flex-1">
                  {client.name}
                </span>
                <ChevronRight className={`w-3 h-3 text-gray-600 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: holding?.color || '#666' }}
                />
                <span className="text-[10px] text-gray-500">{holding?.short_name}</span>
                <span className="text-[10px] text-gray-600 ml-auto">{client.sla}</span>
              </div>
            </button>
          );
        })}
        {filteredClients.length === 0 && (
          <div className="p-4 text-center text-xs text-gray-500">
            Клиенты не найдены
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div className="p-2 border-t border-gray-700 text-[10px] text-gray-500 flex justify-between">
        <span>{filteredClients.length} клиентов</span>
        <span>{holdings.length} холдингов</span>
      </div>
    </aside>
  );
}
