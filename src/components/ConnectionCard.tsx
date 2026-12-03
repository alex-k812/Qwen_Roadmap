import { Wifi, Monitor, Terminal, Globe, Key, ExternalLink } from 'lucide-react';
import { Connection, ConnectionType } from '../types';

interface ConnectionCardProps {
  connection: Connection;
}

const typeConfig: Record<ConnectionType, { icon: typeof Wifi; color: string; label: string }> = {
  vpn: { icon: Wifi, color: 'text-blue-400', label: 'VPN' },
  rdp: { icon: Monitor, color: 'text-green-400', label: 'RDP' },
  ssh: { icon: Terminal, color: 'text-purple-400', label: 'SSH' },
  web: { icon: Globe, color: 'text-cyan-400', label: 'Web' },
};

export default function ConnectionCard({ connection }: ConnectionCardProps) {
  const config = typeConfig[connection.type];
  const Icon = config.icon;

  return (
    <div className="bg-gray-800/50 rounded border border-gray-700/50 p-2.5 hover:border-gray-600 transition-colors">
      <div className="flex items-center gap-2">
        <Icon className={`w-3.5 h-3.5 ${config.color}`} />
        <span className="text-xs font-medium text-gray-200 truncate flex-1">{connection.name}</span>
        <span className="text-[10px] text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">{connection.protocol}</span>
      </div>
      
      <div className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-400">
        <span className="font-mono text-[10px] bg-gray-900 px-1.5 py-0.5 rounded text-gray-300">
          {connection.gateway}:{connection.port}
        </span>
      </div>

      {connection.notes && (
        <p className="text-[10px] text-gray-500 mt-1">{connection.notes}</p>
      )}

      <div className="flex items-center gap-1.5 mt-2 pt-1.5 border-t border-gray-700/30">
        <a
          href={`https://bitpass.company.ru/entry/${encodeURIComponent(connection.bitpass_entry)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[10px] text-amber-400 hover:text-amber-300 transition-colors"
        >
          <Key className="w-3 h-3" />
          Bitpass
        </a>
        <ExternalLink className="w-2.5 h-2.5 text-gray-600 ml-auto" />
      </div>
    </div>
  );
}
