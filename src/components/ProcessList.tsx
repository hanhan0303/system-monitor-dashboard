import React from 'react';
import type { ProcessInfo } from '../types';
import { Activity } from 'lucide-react';

interface ProcessListProps {
  processes: ProcessInfo[];
}

const ProcessList: React.FC<ProcessListProps> = ({ processes }) => {
  return (
    <div className="process-card">
      <div className="process-header">
        <div className="process-header-title">
          <Activity size={18} className="text-purple" />
          <span>Top Resource Processes</span>
        </div>
      </div>

      <div className="process-body">
        {processes.length === 0 ? (
          <div className="process-empty">No active processes data</div>
        ) : (
          <div className="process-table-wrapper">
            <table className="process-table">
              <thead>
                <tr>
                  <th align="left">Process Name</th>
                  <th align="right">CPU Usage</th>
                  <th align="right">Memory Usage</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((proc, idx) => (
                  <tr key={`${proc.name}-${idx}`}>
                    <td className="proc-name">{proc.name}</td>
                    
                    <td align="right">
                      <div className="proc-metric-cell">
                        <span className="proc-metric-value">{proc.cpu}%</span>
                        <div className="proc-bar-bg">
                          <div 
                            className="proc-bar-fill bg-purple" 
                            style={{ width: `${Math.min(proc.cpu, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    
                    <td align="right">
                      <div className="proc-metric-cell">
                        <span className="proc-metric-value">{proc.mem}%</span>
                        <div className="proc-bar-bg">
                          <div 
                            className="proc-bar-fill bg-blue" 
                            style={{ width: `${Math.min(proc.mem, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProcessList;
