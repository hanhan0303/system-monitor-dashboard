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
  Server,
} from 'lucide-react';
import {
  getCpuStatus,
  getMemStatus,
  getDiskStatus,
  bytesToGb,
  formatNetworkSpeed,
} from './utils';

const API_BASE_URL = 'http://localhost:5000/api';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [history, setHistory] = useState<SystemMetrics[]>([]);
  const [scenario, setScenario] = useState<string>('real');
  const [isLoadingScenario, setIsLoadingScenario] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 輔助函式：安全的 Fetch 處理
  async function safeFetch<T>(url: string): Promise<T | null> {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch (err) {
      // 捕獲網路中斷、解析失敗等例外
      console.warn(`Fetch error for ${url}:`, err);
      return null;
    }
  }

  // Fetch current metrics and history

  const fetchData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);

    // 1. 併發請求（ safeFetch 內部會處理錯誤，回傳 null 而非 throw error）
    const [metricsData, historyData, scenarioData] = await Promise.all([
      safeFetch<SystemMetrics>(`${API_BASE_URL}/metrics`),
      safeFetch<SystemMetrics[]>(`${API_BASE_URL}/history`),
      safeFetch<{ scenario: string }>(`${API_BASE_URL}/scenario`),
    ]);

    // 2. 成功的獨立更新 state，失敗的保留舊資料或作適當處理
    if (metricsData) setMetrics(metricsData);
    if (historyData) setHistory(historyData);
    if (scenarioData) setScenario(scenarioData.scenario);

    // 3. 全局錯誤判斷（三個都抓不到資料時才認定伺服器斷線）
    const isAllFailed = !metricsData && !historyData && !scenarioData;

    if (isAllFailed) {
      setError(
        'Could not connect to the backend server. Please verify node server.js is running.',
      );
    } else {
      setError(null);
    }

    setIsRefreshing(false);
  };

  // Poll data every 2 seconds
  useEffect(() => {
    fetchData(); // Initial load
    const interval = setInterval(() => {
      fetchData();
    }, 2000);
    return () => clearInterval(interval);
  }, [scenario]);

  // Handle manual scenario change
  const handleScenarioChange = async (newScenario: string) => {
    setIsLoadingScenario(true);
    try {
      const res = await fetch(`${API_BASE_URL}/scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: newScenario }),
      });

      if (!res.ok) throw new Error('Failed to change scenario');

      const data = await res.json();
      setScenario(data.scenario);
    } catch (err) {
      // 判斷 err 是否為標準 Error 物件，如果是就取 err.message，否則給予預設訊息
      const errorMessage =
        err instanceof Error ? err.message : 'An error occurred';
      alert('Error updating scenario: ' + errorMessage);
    } finally {
      setIsLoadingScenario(false);
    }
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
      activeAlerts.push(
        `System memory utilization is critical: ${metrics.memory.percentage}%`,
      );
    }

    if (getDiskStatus(metrics.disk.percentage) === 'critical') {
      activeAlerts.push(
        `Disk space warning! Free capacity is critically low: ${metrics.disk.percentage}% used`,
      );
    }
  }

  return (
    <div className="dashboard-container">
      {/* Header Banner */}
      <header className="dashboard-header">
        <div className="header-brand">
          <Server className="brand-logo" size={24} />
          <div>
            <div className="brand-title-row">
              <h1>PulseMonitor</h1>
              <span className="live-status-pill">
                <span className="pulse-dot"></span> LIVE
              </span>
            </div>
            <p className="subtitle">Real-time Node.js + React System Dashboard</p>
          </div>
        </div>
        <div className="header-actions">
          <button
            onClick={() => fetchData(true)}
            disabled={isRefreshing}
            className={`refresh-btn ${isRefreshing ? 'spinning' : ''}`}
            title="Force refresh metrics"
          >
            <RefreshCw size={15} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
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
            <div
              key={idx}
              className="alert-banner alert-critical"
            >
              <AlertTriangle size={18} />
              <span>{alertText}</span>
            </div>
          ))}
        </div>
      )}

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
              value={formatNetworkSpeed(
                metrics.network.rx_sec + metrics.network.tx_sec,
              )}
              unit=""
              icon={Network}
              subValue={`Down: ${formatNetworkSpeed(metrics.network.rx_sec)} | Up: ${formatNetworkSpeed(metrics.network.tx_sec)}`}
              status="normal"
              colorClass="cyan"
            />
          </section>

          {/* Main Flat Dashboard Split Layout */}
          <section className="dashboard-split">
            <div className="split-left">
              <HistoryChart history={history} />
              <ScenarioSelector
                currentScenario={scenario}
                onScenarioChange={handleScenarioChange}
                isLoading={isLoadingScenario}
              />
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
        <p>
          PulseMonitor Dashboard. Performance checked &lt; 2s load time. Powered
          by Vite + React + Node.js
        </p>
      </footer>
    </div>
  );
};

export default App;
