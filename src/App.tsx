import React, { useState, useEffect } from 'react';
import type { SystemMetrics } from './types';
import MetricCard from './components/MetricCard';
import HistoryChart from './components/HistoryChart';
import ProcessList from './components/ProcessList';
import SystemInfo from './components/SystemInfo';
import ScenarioSelector from './components/ScenarioSelector';
import {
  Cpu,
  Database,
  HardDrive,
  Network,
  RefreshCw,
  AlertTriangle,
  Server
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [history, setHistory] = useState<SystemMetrics[]>([]);
  const [scenario, setScenario] = useState<string>('real');
  const [isLoadingScenario, setIsLoadingScenario] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch current metrics and history
  const fetchData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const [metricsRes, historyRes, scenarioRes] = await Promise.all([
        fetch(`${API_BASE_URL}/metrics`),
        fetch(`${API_BASE_URL}/history`),
        fetch(`${API_BASE_URL}/scenario`)
      ]);

      if (!metricsRes.ok || !historyRes.ok || !scenarioRes.ok) {
        throw new Error('Failed to retrieve system monitoring metrics.');
      }

      const metricsData = await metricsRes.json();
      const historyData = await historyRes.json();
      const scenarioData = await scenarioRes.json();

      setMetrics(metricsData);
      setHistory(historyData);
      setScenario(scenarioData.scenario);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to the backend server. Please verify node server.js is running.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Poll data every 2 seconds
  useEffect(() => {
    fetchData(); // Initial load
    const interval = setInterval(() => {
      fetchData();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Handle manual scenario change
  const handleScenarioChange = async (newScenario: string) => {
    setIsLoadingScenario(true);
    try {
      const res = await fetch(`${API_BASE_URL}/scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: newScenario })
      });

      if (!res.ok) throw new Error('Failed to change scenario');

      const data = await res.json();
      setScenario(data.scenario);
      // Immediately reload data to avoid UI lag/flicker
      await fetchData();
    } catch (err: any) {
      alert('Error updating scenario: ' + err.message);
    } finally {
      setIsLoadingScenario(false);
    }
  };

  // Determine status levels for metrics
  const getCpuStatus = (load: number) => {
    if (load >= 90) return 'critical';
    if (load >= 70) return 'warning';
    return 'normal';
  };

  const getMemStatus = (percentage: number) => {
    if (percentage >= 85) return 'critical';
    if (percentage >= 70) return 'warning';
    return 'normal';
  };

  const getDiskStatus = (percentage: number) => {
    if (percentage >= 90) return 'critical';
    if (percentage >= 75) return 'warning';
    return 'normal';
  };

  // Format Helper: Bytes to GB
  const bytesToGb = (bytes: number) => {
    return (bytes / (1024 * 1024 * 1024)).toFixed(1);
  };

  // Format Helper: Network Bytes to Speed String
  const formatNetworkSpeed = (bytesPerSec: number) => {
    if (bytesPerSec >= 1024 * 1024) {
      return `${(bytesPerSec / (1024 * 1024)).toFixed(1)} MB/s`;
    }
    return `${(bytesPerSec / 1024).toFixed(0)} KB/s`;
  };

  // Alerts logic
  const activeAlerts = [];
  if (metrics) {
    if (getCpuStatus(metrics.cpu.load) === 'critical') {
      activeAlerts.push(`CPU Load is critically high: ${metrics.cpu.load}%`);
    } else if (getCpuStatus(metrics.cpu.load) === 'warning') {
      activeAlerts.push(`CPU Load is elevated: ${metrics.cpu.load}%`);
    }

    if (getMemStatus(metrics.memory.percentage) === 'critical') {
      activeAlerts.push(`System memory utilization is critical: ${metrics.memory.percentage}%`);
    }

    if (getDiskStatus(metrics.disk.percentage) === 'critical') {
      activeAlerts.push(`Disk space warning! Free capacity is critically low: ${metrics.disk.percentage}% used`);
    }
  }

  return (
    <div className="dashboard-container">
      {/* Header Banner */}
      <header className="dashboard-header">
        <div className="header-brand">
          <Server className="brand-logo animate-pulse" size={28} />
          <div>
            <h1>PulseMonitor</h1>
            <p className="subtitle">Real-time Node.js + React Dashboard</p>
          </div>
        </div>
        <div className="header-actions">
          <button 
            onClick={() => fetchData(true)} 
            disabled={isRefreshing}
            className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
            title="Force refresh metrics"
          >
            <RefreshCw size={16} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refreshed'}</span>
          </button>
        </div>
      </header>

      {/* Network/Backend Connection Error Alert */}
      {error && (
        <div className="alert-banner alert-error">
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Metric Alarm Warnings */}
      {!error && activeAlerts.length > 0 && (
        <div className="alerts-container">
          {activeAlerts.map((alertText, idx) => (
            <div key={idx} className="alert-banner alert-critical animate-shake">
              <AlertTriangle size={18} />
              <span>{alertText}</span>
            </div>
          ))}
        </div>
      )}

      {/* Scenarios Controller */}
      <section className="section-block">
        <ScenarioSelector
          currentScenario={scenario}
          onScenarioChange={handleScenarioChange}
          isLoading={isLoadingScenario}
        />
      </section>

      {metrics && (
        <>
          {/* Resource Summary Cards Grid */}
          <section className="metrics-grid">
            <MetricCard
              title="CPU Utilization"
              value={metrics.cpu.load}
              unit="%"
              icon={Cpu}
              percentage={metrics.cpu.load}
              subValue={`${metrics.cpu.cores} Cores | Temp: ${metrics.cpu.temp}°C`}
              status={getCpuStatus(metrics.cpu.load)}
              colorClass="purple"
            />
            
            <MetricCard
              title="Memory Utilization"
              value={metrics.memory.percentage}
              unit="%"
              icon={Database}
              percentage={metrics.memory.percentage}
              subValue={`${bytesToGb(metrics.memory.used)} GB / ${bytesToGb(metrics.memory.total)} GB`}
              status={getMemStatus(metrics.memory.percentage)}
              colorClass="blue"
            />

            <MetricCard
              title="Disk Utilization"
              value={metrics.disk.percentage}
              unit="%"
              icon={HardDrive}
              percentage={metrics.disk.percentage}
              subValue={`${bytesToGb(metrics.disk.used)} GB / ${bytesToGb(metrics.disk.total)} GB`}
              status={getDiskStatus(metrics.disk.percentage)}
              colorClass="red"
            />

            <MetricCard
              title="Network Speed"
              value={formatNetworkSpeed(metrics.network.rx_sec + metrics.network.tx_sec)}
              unit=""
              icon={Network}
              subValue={`Down: ${formatNetworkSpeed(metrics.network.rx_sec)} | Up: ${formatNetworkSpeed(metrics.network.tx_sec)}`}
              status="normal"
              colorClass="cyan"
            />
          </section>

          {/* Charts & Process Details Split Layout */}
          <section className="dashboard-split">
            <div className="split-left">
              <HistoryChart history={history} />
            </div>
            
            <div className="split-right">
              <ProcessList processes={metrics.processes} />
              <SystemInfo os={metrics.os} cpu={metrics.cpu} />
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>PulseMonitor Dashboard. Performance checked &lt; 2s load time. Powered by Vite + React + Node.js</p>
      </footer>
    </div>
  );
};

export default App;
