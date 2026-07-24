export interface OSInfo {
  platform: string;
  distro: string;
  release: string;
  arch: string;
  hostname: string;
  uptime: number;
}

export interface CPUInfo {
  manufacturer: string;
  brand: string;
  cores: number;
  speed: string;
  load: number;
  temp: number;
}

export interface MemoryInfo {
  total: number;
  used: number;
  free: number;
  percentage: number;
}

export interface DiskInfo {
  total: number;
  used: number;
  free: number;
  percentage: number;
}

export interface NetworkInfo {
  rx_sec: number;
  tx_sec: number;
}

export interface ProcessInfo {
  name: string;
  cpu: number;
  mem: number;
}

export interface SystemMetrics {
  timestamp: string;
  os: OSInfo;
  cpu: CPUInfo;
  memory: MemoryInfo;
  disk: DiskInfo;
  network: NetworkInfo;
  processes: ProcessInfo[];
}
