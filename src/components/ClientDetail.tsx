import { useMemo, useState } from 'react';
import {
  Building2, Globe, Server, HardDrive, Mail, Shield,
  Lock, Wifi, Tag, FileText, Clock, MapPin, ExternalLink,
  BookOpen, Key, Network, AlertTriangle
} from 'lucide-react';
import { Client, Holding, Asset, Domain, Service, Connection, Certificate, RoadmapData } from '../types';
import ServiceCard from './ServiceCard';
import ConnectionCard from './ConnectionCard';
import CertificateBadge from './CertificateBadge';

interface ClientDetailProps {
  client: Client;
  data: RoadmapData;
}

type Tab = 'overview' | 'services' | 'domains' | 'connections' | 'certificates';

const priorityLabels = { high: 'Высокий', medium: 'Средний', low: 'Низкий' };
const priorityColors = { high: 'text-red-400 bg-red-400/10', medium: 'text-amber-400 bg-amber-400/10', low: 'text-gray-400 bg-gray-400/10' };

export default function ClientDetail({ client, data }: ClientDetailProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const holding = useMemo(() => data.holdings.find(h => h.id === client.holding_id), [data, client]);
  const asset = useMemo(() => data.assets.find(a => a.id === client.asset_id), [data, client]);
  const domains = useMemo(() => data.domains.filter(d => client.domain_ids.includes(d.id)), [data, client]);
  const services = useMemo(() => data.services.filter(s => client.service_ids.includes(s.id)), [data, client]);
  const connections = useMemo(() => data.connections.filter(c => c.client_id === client.id), [data, client]);
  const certificates = useMemo(() =>
    data.certificates.filter(cert =>
      cert.domain_id && domains.some(d => d.id === cert.domain_id)
    ), [data, domains]);

  // Group services by type
  const servicesByType = useMemo(() => {
    const groups: Record<string, Service[]> = {};
    services.forEach(s => {
      if (!groups[s.type]) groups[s.type] = [];
      groups[s.type].push(s);
    });
    return groups;
  }, [services]);

  const tabs: { id: Tab; label: string; icon: typeof Globe; count?: number }[] = [
    { id: 'overview', label: 'Обзор', icon: Network },
    { id: 'services', label: 'Сервисы', icon: Server, count: services.length },
    { id: 'domains', label: 'Домены', icon: Globe, count: domains.length },
    { id: 'connections', label: 'Подключения', icon: Wifi, count: connections.length },
    { id: 'certificates', label: 'Сертификаты', icon: Shield, count: certificates.length },
  ];

  const expiredCerts = certificates.filter(c => c.status === 'expired');
  const expiringCerts = certificates.filter(c => c.status === 'expiring');

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Client Header */}
      <header className="px-4 py-3 border-b border-gray-700 bg-gray-900/50">
        <div className="flex items-start gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
            style={{ backgroundColor: holding?.color || '#666' }}
          >
            {client.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">{client.name}</h2>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${priorityColors[client.priority]}`}>
                {priorityLabels[client.priority]}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-0.5 text-[11px] text-gray-400">
              <span className="flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                {holding?.name}
              </span>
              {asset && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {asset.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                SLA: {client.sla}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={`https://confluence.company.ru/client/${client.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 bg-blue-400/10 px-2 py-1 rounded"
            >
              <BookOpen className="w-3 h-3" />
              Confluence
            </a>
            <a
              href={`https://bitpass.company.ru/client/${client.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] text-amber-400 hover:text-amber-300 bg-amber-400/10 px-2 py-1 rounded"
            >
              <Key className="w-3 h-3" />
              Bitpass
            </a>
          </div>
        </div>

        {/* Tags */}
        <div className="flex items-center gap-1 mt-2">
          {client.tags.map(tag => (
            <span key={tag} className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <Tag className="w-2.5 h-2.5" />
              {tag}
            </span>
          ))}
          <span className="text-[10px] text-gray-500 ml-auto">{client.contract}</span>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex border-b border-gray-700 bg-gray-900/30">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
              {tab.count !== undefined && (
                <span className="text-[9px] bg-gray-800 px-1 rounded">{tab.count}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'overview' && (
          <OverviewTab
            client={client}
            holding={holding}
            asset={asset}
            domains={domains}
            services={services}
            servicesByType={servicesByType}
            connections={connections}
            certificates={certificates}
            expiredCerts={expiredCerts}
            expiringCerts={expiringCerts}
            data={data}
          />
        )}
        {activeTab === 'services' && (
          <ServicesTab services={services} servicesByType={servicesByType} data={data} />
        )}
        {activeTab === 'domains' && (
          <DomainsTab domains={domains} data={data} />
        )}
        {activeTab === 'connections' && (
          <ConnectionsTab connections={connections} />
        )}
        {activeTab === 'certificates' && (
          <CertificatesTab certificates={certificates} data={data} />
        )}
      </div>
    </div>
  );
}

/* ===== Overview Tab ===== */
function OverviewTab({
  client, holding, asset, domains, services, servicesByType,
  connections, certificates, expiredCerts, expiringCerts, data
}: {
  client: Client;
  holding: Holding | undefined;
  asset: Asset | undefined;
  domains: Domain[];
  services: Service[];
  servicesByType: Record<string, Service[]>;
  connections: Connection[];
  certificates: Certificate[];
  expiredCerts: Certificate[];
  expiringCerts: Certificate[];
  data: RoadmapData;
}) {
  return (
    <div className="space-y-4">
      {/* Alerts */}
      {(expiredCerts.length > 0 || expiringCerts.length > 0) && (
        <div className="bg-red-900/20 border border-red-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-red-400 text-xs font-medium mb-1">
            <AlertTriangle className="w-4 h-4" />
            Внимание: проблемы с сертификатами
          </div>
          {expiredCerts.map(c => (
            <p key={c.id} className="text-[11px] text-red-300 ml-6">• {c.name} — истёк</p>
          ))}
          {expiringCerts.map(c => (
            <p key={c.id} className="text-[11px] text-amber-300 ml-6">• {c.name} — истекает скоро</p>
          ))}
        </div>
      )}

      {/* Infrastructure summary */}
      <div className="grid grid-cols-4 gap-3">
        <StatBox label="Домены" value={domains.length} icon={Globe} color="text-blue-400" />
        <StatBox label="Сервисы" value={services.length} icon={Server} color="text-green-400" />
        <StatBox label="Подключения" value={connections.length} icon={Wifi} color="text-purple-400" />
        <StatBox label="Сертификаты" value={certificates.length} icon={Shield} color="text-cyan-400" />
      </div>

      {/* Description */}
      <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
        <h3 className="text-xs font-medium text-gray-300 mb-1">Описание</h3>
        <p className="text-[11px] text-gray-400">{client.description}</p>
      </div>

      {/* Services overview - compact */}
      <div>
        <h3 className="text-xs font-medium text-gray-300 mb-2">Инфраструктура</h3>
        <div className="grid grid-cols-2 gap-2">
          {services.map(s => (
            <ServiceCard key={s.id} service={s} compact />
          ))}
        </div>
      </div>

      {/* Connections overview */}
      <div>
        <h3 className="text-xs font-medium text-gray-300 mb-2">Способы подключения</h3>
        <div className="grid grid-cols-2 gap-2">
          {connections.map(c => (
            <ConnectionCard key={c.id} connection={c} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, icon: Icon, color }: { label: string; value: number; icon: typeof Globe; color: string }) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-2.5 border border-gray-700/50 text-center">
      <Icon className={`w-4 h-4 ${color} mx-auto mb-1`} />
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-[10px] text-gray-500">{label}</div>
    </div>
  );
}

/* ===== Services Tab ===== */
function ServicesTab({ services, servicesByType, data }: {
  services: Service[];
  servicesByType: Record<string, Service[]>;
  data: RoadmapData;
}) {
  const typeLabels: Record<string, { label: string; icon: typeof Server }> = {
    virtualization: { label: 'Виртуализация', icon: Server },
    backup: { label: 'Резервное копирование', icon: HardDrive },
    email: { label: 'Почта', icon: Mail },
    email_gateway: { label: 'Почтовые шлюзы', icon: Shield },
    gateway: { label: 'Шлюзы / UTM', icon: Lock },
    load_balancer: { label: 'Балансировщики', icon: Network },
  };

  return (
    <div className="space-y-4">
      {Object.entries(servicesByType).map(([type, typeServices]) => {
        const config = typeLabels[type] || { label: type, icon: Server };
        const Icon = config.icon;
        return (
          <div key={type}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4 text-gray-400" />
              <h3 className="text-xs font-medium text-gray-300">{config.label}</h3>
              <span className="text-[10px] text-gray-500">({typeServices.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {typeServices.map(s => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ===== Domains Tab ===== */
function DomainsTab({ domains, data }: { domains: Domain[]; data: RoadmapData }) {
  const typeLabels: Record<string, string> = {
    primary: 'Основной',
    internal: 'Внутренний',
    service: 'Сервисный',
  };
  const typeColors: Record<string, string> = {
    primary: 'text-blue-400 bg-blue-400/10',
    internal: 'text-purple-400 bg-purple-400/10',
    service: 'text-cyan-400 bg-cyan-400/10',
  };

  return (
    <div className="space-y-2">
      {domains.map(domain => {
        const domainCerts = data.certificates.filter(c => c.domain_id === domain.id);
        const domainServices = data.services.filter(s => domain.id && s.domain_ids.includes(domain.id));
        return (
          <div key={domain.id} className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-semibold text-gray-200 font-mono">{domain.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${typeColors[domain.type]}`}>
                {typeLabels[domain.type]}
              </span>
              {domain.dns_hosted && (
                <span className="text-[10px] text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">DNS</span>
              )}
            </div>
            {domain.notes && (
              <p className="text-[11px] text-gray-500 mt-1 ml-6">{domain.notes}</p>
            )}
            {domain.registrar && (
              <p className="text-[10px] text-gray-500 mt-1 ml-6">Регистратор: {domain.registrar}</p>
            )}
            {/* Linked services */}
            {domainServices.length > 0 && (
              <div className="mt-2 ml-6 flex flex-wrap gap-1">
                {domainServices.map(s => (
                  <span key={s.id} className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded">
                    {s.name}
                  </span>
                ))}
              </div>
            )}
            {/* Certificates */}
            {domainCerts.length > 0 && (
              <div className="mt-2 ml-6 space-y-1">
                {domainCerts.map(cert => (
                  <CertificateBadge key={cert.id} certificate={cert} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ===== Connections Tab ===== */
function ConnectionsTab({ connections }: { connections: Connection[] }) {
  return (
    <div className="space-y-2">
      {connections.map(conn => (
        <ConnectionCard key={conn.id} connection={conn} />
      ))}
    </div>
  );
}

/* ===== Certificates Tab ===== */
function CertificatesTab({ certificates, data }: { certificates: Certificate[]; data: RoadmapData }) {
  return (
    <div className="space-y-2">
      {certificates.map(cert => {
        const linkedServices = cert.service_ids.map(sid => data.services.find(s => s.id === sid)).filter(Boolean);
        return (
          <div key={cert.id} className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-3">
            <CertificateBadge certificate={cert} />
            <div className="mt-2 ml-1 flex flex-wrap gap-1">
              {linkedServices.map(s => s && (
                <span key={s.id} className="text-[10px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <Server className="w-2.5 h-2.5" />
                  {s.name}
                </span>
              ))}
            </div>
            <div className="mt-1.5 ml-1 text-[10px] text-gray-500">
              Тип: {cert.type === 'wildcard' ? 'Wildcard' : cert.type === 'san' ? 'SAN' : 'Single'} •
              {' '}Автопродление: {cert.auto_renew ? 'Да' : 'Нет'} •
              {' '}PRTG: #{cert.prtg_sensor_id}
            </div>
          </div>
        );
      })}
    </div>
  );
}
