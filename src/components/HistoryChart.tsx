import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import type { SystemMetrics } from '../types';
import { Cpu, HardDrive, Network } from 'lucide-react';

interface HistoryChartProps {
  history: SystemMetrics[];
}

type TabType = 'cpu' | 'memory' | 'network';

const HistoryChart: React.FC<HistoryChartProps> = ({ history }) => {
  const [activeTab, setActiveTab] = useState<TabType>('cpu');

  // Prepare chart data based on selected tab
  const chartData = history.map(item => {
    if (activeTab === 'network') {
      return {
        timestamp: item.timestamp,
        Download: parseFloat((item.network.rx_sec / (1024 * 1024)).toFixed(2)), // in MB/s
        Upload: parseFloat((item.network.tx_sec / (1024 * 1024)).toFixed(2)), // in MB/s
      };
    }
    return {
      timestamp: item.timestamp,
      Usage: activeTab === 'cpu' ? item.cpu.load : item.memory.percentage,
    };
  });

  const getGradientColors = () => {
    switch (activeTab) {
      case 'cpu':
        return { stroke: '#ff6b00', fill: 'url(#cpuGrad)' };
      case 'memory':
        return { stroke: '#f59e0b', fill: 'url(#memGrad)' };
      case 'network':
        return {
          downloadStroke: '#10b981',
          downloadFill: 'url(#rxGrad)',
          uploadStroke: '#ff8c00',
          uploadFill: 'url(#txGrad)'
        };
    }
  };

  const colors = getGradientColors();

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3 className="chart-title">Real-Time Performance Trends</h3>
        <div className="chart-tabs">
          <button
            className={`chart-tab-btn ${activeTab === 'cpu' ? 'active tab-cpu' : ''}`}
            onClick={() => setActiveTab('cpu')}
          >
            <Cpu size={16} />
            <span>CPU</span>
          </button>
          <button
            className={`chart-tab-btn ${activeTab === 'memory' ? 'active tab-mem' : ''}`}
            onClick={() => setActiveTab('memory')}
          >
            <HardDrive size={16} />
            <span>Memory</span>
          </button>
          <button
            className={`chart-tab-btn ${activeTab === 'network' ? 'active tab-net' : ''}`}
            onClick={() => setActiveTab('network')}
          >
            <Network size={16} />
            <span>Network</span>
          </button>
        </div>
      </div>

      <div className="chart-body">
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="rxGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff8c00" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#ff8c00" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            
            <XAxis
              dataKey="timestamp"
              stroke="#94a3b8"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              style={{ fontSize: '12px' }}
            />
            
            <YAxis
              stroke="#94a3b8"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              style={{ fontSize: '12px' }}
              domain={[0, activeTab === 'network' ? 'auto' : 100]}
              tickFormatter={(v) => activeTab === 'network' ? `${v} MB/s` : `${v}%`}
            />
            
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                borderRadius: '8px',
                color: '#0f172a',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                fontFamily: 'system-ui, sans-serif',
                fontSize: '13px'
              }}
              formatter={(value: any) => {
                if (activeTab === 'network') {
                  return [`${value} MB/s`, 'Speed'];
                }
                return [`${value}%`, 'Usage'];
              }}
            />

            {activeTab === 'network' ? (
              <>
                <Area
                  type="monotone"
                  dataKey="Download"
                  stroke={(colors as any).downloadStroke}
                  fillOpacity={1}
                  fill={(colors as any).downloadFill}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Upload"
                  stroke={(colors as any).uploadStroke}
                  fillOpacity={1}
                  fill={(colors as any).uploadFill}
                  strokeWidth={2}
                />
              </>
            ) : (
              <Area
                type="monotone"
                dataKey="Usage"
                stroke={(colors as any).stroke}
                fillOpacity={1}
                fill={(colors as any).fill}
                strokeWidth={2}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HistoryChart;
