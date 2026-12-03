import { Globe, Shield, CheckCircle, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';
import { Certificate, CertStatus } from '../types';

interface CertificateBadgeProps {
  certificate: Certificate;
  serviceName?: string;
}

const statusConfig: Record<CertStatus, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  valid: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Действует' },
  expiring: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10', label: 'Истекает' },
  expired: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Истёк' },
};

export default function CertificateBadge({ certificate, serviceName }: CertificateBadgeProps) {
  const config = statusConfig[certificate.status];
  const Icon = config.icon;
  const expiresDate = new Date(certificate.expires_at);
  const now = new Date();
  const daysLeft = Math.ceil((expiresDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded border ${config.bg} border-gray-700/50`}>
      <Icon className={`w-3.5 h-3.5 ${config.color}`} />
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-medium text-gray-200 truncate">{certificate.name}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-gray-500">{certificate.issuer}</span>
          <span className={`text-[10px] ${config.color}`}>
            {certificate.status === 'valid'
              ? `${daysLeft} дн.`
              : certificate.status === 'expiring'
              ? `${daysLeft} дн. ⚠`
              : 'истёк'}
          </span>
        </div>
      </div>
      {certificate.auto_renew && (
        <RefreshCw className="w-3 h-3 text-green-500" />
      )}
      {serviceName && (
        <span className="text-[9px] text-gray-500 bg-gray-800 px-1 rounded">{serviceName}</span>
      )}
      <a
        href={`https://prtg.company.ru/sensor?id=${certificate.prtg_sensor_id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[10px] text-gray-500 hover:text-gray-300"
        title="Мониторинг PRTG"
      >
        <Globe className="w-3 h-3" />
      </a>
    </div>
  );
}
