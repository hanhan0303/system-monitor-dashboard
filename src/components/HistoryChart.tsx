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
        return { stroke: '#c084fc', fill: 'url(#cpuGrad)' };
      case 'memory':
        return { stroke: '#3b82f6', fill: 'url(#memGrad)' };
      case 'network':
        return {
          downloadStroke: '#10b981',
          downloadFill: 'url(#rxGrad)',
          uploadStroke: '#06b6d4',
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
                <stop offset="5%" stopColor="#c084fc" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#c084fc" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="rxGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="txGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#2e303a" vertical={false} />
            
            <XAxis
              dataKey="timestamp"
              stroke="#6b7280"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              style={{ fontSize: '12px' }}
            />
            
            <YAxis
              stroke="#6b7280"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              style={{ fontSize: '12px' }}
              domain={[0, activeTab === 'network' ? 'auto' : 100]}
              tickFormatter={(v) => activeTab === 'network' ? `${v} MB/s` : `${v}%`}
            />
            
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                borderColor: '#475569',
                borderRadius: '8px',
                color: '#f3f4f6',
                fontFamily: 'system-ui, sans-serif'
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
