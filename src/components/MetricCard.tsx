import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  percentage?: number;
  subValue?: string;
  status: 'normal' | 'warning' | 'critical';
  colorClass: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  icon: Icon,
  percentage,
  subValue,
  status,
  colorClass
}) => {
  // Determine status border/shadow glow styles
  const statusStyles = {
    normal: 'status-normal',
    warning: 'status-warning',
    critical: 'status-critical'
  }[status];

  return (
    <div className={`metric-card ${statusStyles} card-glow-${colorClass}`}>
      <div className="metric-header">
        <span className="metric-title">{title}</span>
        <div className={`metric-icon-wrapper text-${colorClass}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="metric-body">
        <div className="metric-main-value">
          <span className="metric-value">{value}</span>
          <span className="metric-unit">{unit}</span>
        </div>
        
        {percentage !== undefined && (
          <div className="metric-progress-container">
            <div className="metric-progress-label">
              <span>Usage</span>
              <span>{percentage}%</span>
            </div>
            <div className="metric-progress-bg">
              <div 
                className={`metric-progress-fill bg-${colorClass}`} 
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          </div>
        )}

        {subValue && (
          <div className="metric-sub-value">
            {subValue}
          </div>
        )}
      </div>

      {status !== 'normal' && (
        <div className={`status-badge badge-${status}`}>
          {status.toUpperCase()}
        </div>
      )}
    </div>
  );
};

export default MetricCard;
