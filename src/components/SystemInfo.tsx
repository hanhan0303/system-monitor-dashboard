import React from 'react';
import type { OSInfo, CPUInfo } from '../types';
import { Server, Info, Clock, Cpu } from 'lucide-react';

interface SystemInfoProps {
  os: OSInfo;
  cpu: CPUInfo;
}

const SystemInfo: React.FC<SystemInfoProps> = ({ os, cpu }) => {
  // Format uptime (seconds) to human-readable string
  const formatUptime = (seconds: number) => {
    if (typeof seconds !== 'number' || isNaN(seconds)) {
      return 'N/A';
    }
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${secs}s`);

    return parts.join(' ');
  };

  return (
    <div className="sysinfo-card">
      <div className="sysinfo-header">
        <Server size={18} className="text-cyan" />
        <span>System Environment Details</span>
      </div>

      <div className="sysinfo-body">
        <div className="sysinfo-grid">
          
          <div className="sysinfo-item">
            <div className="sysinfo-item-label">
              <Info size={14} className="text-gray" />
              <span>Hostname</span>
            </div>
            <div className="sysinfo-item-value">{os.hostname || 'N/A'}</div>
          </div>

          <div className="sysinfo-item">
            <div className="sysinfo-item-label">
              <Info size={14} className="text-gray" />
              <span>OS Distribution</span>
            </div>
            <div className="sysinfo-item-value">
              {os.distro} ({os.platform} {os.arch})
            </div>
          </div>

          <div className="sysinfo-item">
            <div className="sysinfo-item-label">
              <Clock size={14} className="text-gray" />
              <span>Uptime</span>
            </div>
            <div className="sysinfo-item-value">{formatUptime(os.uptime)}</div>
          </div>

          <div className="sysinfo-item">
            <div className="sysinfo-item-label">
              <Cpu size={14} className="text-gray" />
              <span>Processor</span>
            </div>
            <div className="sysinfo-item-value">
              {cpu.manufacturer} {cpu.brand} @ {cpu.speed}GHz ({cpu.cores} Cores)
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SystemInfo;
