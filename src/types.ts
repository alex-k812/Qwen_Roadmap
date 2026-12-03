export interface Meta {
  version: string;
  last_sync: string;
  git_branch: string;
}

export interface Holding {
  id: string;
  name: string;
  short_name: string;
  description: string;
  color: string;
}

export interface Asset {
  id: string;
  name: string;
  holding_id: string;
  inn: string;
  location: string;
}

export type ClientPriority = 'high' | 'medium' | 'low';

export interface Client {
  id: string;
  name: string;
  asset_id: string;
  holding_id: string;
  priority: ClientPriority;
  sla: string;
  contract: string;
  description: string;
  domain_ids: string[];
  service_ids: string[];
  connection_ids: string[];
  tags: string[];
}

export type DomainType = 'primary' | 'internal' | 'service';

export interface Domain {
  id: string;
  name: string;
  type: DomainType;
  registrar: string | null;
  client_ids: string[];
  dns_hosted: boolean;
  notes: string;
}

export type ServiceType =
  | 'virtualization'
  | 'backup'
  | 'email'
  | 'email_gateway'
  | 'gateway'
  | 'load_balancer';

export type ServiceStatus = 'operational' | 'warning' | 'critical';

export interface Service {
  id: string;
  name: string;
  type: ServiceType;
  version: string;
  description: string;
  client_ids: string[];
  domain_ids: string[];
  shared: boolean;
  shared_with?: string[];
  confluence_url: string;
  bitpass_folder: string;
  status: ServiceStatus;
}

export type ConnectionType = 'vpn' | 'rdp' | 'ssh' | 'web';

export interface Connection {
  id: string;
  name: string;
  type: ConnectionType;
  protocol: string;
  gateway: string;
  port: number;
  client_id: string;
  bitpass_entry: string;
  notes: string;
}

export type CertType = 'wildcard' | 'single' | 'san';
export type CertStatus = 'valid' | 'expiring' | 'expired';

export interface Certificate {
  id: string;
  name: string;
  type: CertType;
  issuer: string;
  domain_id: string;
  service_ids: string[];
  expires_at: string;
  prtg_sensor_id: string;
  auto_renew: boolean;
  status: CertStatus;
}

export interface RoadmapData {
  meta: Meta;
  holdings: Holding[];
  assets: Asset[];
  clients: Client[];
  domains: Domain[];
  services: Service[];
  connections: Connection[];
  certificates: Certificate[];
}
