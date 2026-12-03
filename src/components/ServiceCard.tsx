import { ExternalLink, BookOpen, Key, Server, Mail, Shield, HardDrive, Globe, Lock } from 'lucide-react';
import { Service, ServiceType, ServiceStatus } from '../types';

interface ServiceCardProps {
  service: Service;
  compact?: boolean;
}

const serviceTypeConfig: Record<ServiceType, { icon: typeof Server; color: string; label: string }> = {
  virtualization: { icon: Server, color: 'text-blue-400', label: 'Виртуализация' },
  backup: { icon: HardDrive, color: 'text-green-400', label: 'Резервное копирование' },
  email: { icon: Mail, color: 'text-purple-400', label: 'Почта' },
  email_gateway: { icon: Shield, color: 'text-orange-400', label: 'Почтовый шлюз' },
  gateway: { icon: Globe, color: 'text-cyan-400', label: 'Шлюз / UTM' },
  load_balancer: { icon: Lock, color: 'text-pink-400', label: 'Балансировщик' },
};

const statusConfig: Record<ServiceStatus, { dot: string; label: string }> = {
  operational: { dot: 'bg-green-400', label: 'OK' },
  warning: { dot: 'bg-amber-400', label: 'Внимание' },
  critical: { dot: 'bg-red-400', label: 'Проблема' },
};

export default function ServiceCard({ service, compact = false }: ServiceCardProps) {
  const config = serviceTypeConfig[service.type];
  const status = statusConfig[service.status];
  const Icon = config.icon;

  if (compact) {
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 bg-gray-800/50 rounded border border-gray-700/50">
        <Icon className={`w-3.5 h-3.5 ${config.color}`} />
        <span className="text-xs text-gray-300 truncate flex-1">{service.name}</span>
        <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-3 hover:border-gray-600 transition-colors">
      <div className="flex items-start gap-2">
        <div className={`p-1.5 rounded bg-gray-700/50 ${config.color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-semibold text-gray-200 truncate">{service.name}</h4>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} title={status.label} />
          </div>
          <p className="text-[10px] text-gray-500 mt-0.5">{config.label} • v{service.version}</p>
        </div>
      </div>

      <p className="text-[11px] text-gray-400 mt-2 line-clamp-2">{service.description}</p>

      {service.shared && (
        <div className="mt-1.5 flex items-center gap-1">
          <span className="text-[10px] text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">
            Общий сервис
          </span>
        </div>
      )}

      {/* Links */}
      <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-gray-700/50">
        <a
          href={service.confluence_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 transition-colors"
        >
          <BookOpen className="w-3 h-3" />
          Confluence
        </a>
        <span className="text-gray-700">|</span>
        <a
          href={`https://bitpass.company.ru/folder/${encodeURIComponent(service.bitpass_folder)}`}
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
