import React from 'react';
import { ShieldCheck, Flame, Disc, Radio } from 'lucide-react';

interface ScenarioSelectorProps {
  currentScenario: string;
  onScenarioChange: (scenario: string) => void;
  isLoading: boolean;
}

const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  currentScenario,
  onScenarioChange,
  isLoading
}) => {
  const scenarios = [
    {
      id: 'real',
      name: 'Live System Data',
      desc: 'Real system metrics from host',
      icon: Radio,
      color: 'cyan'
    },
    {
      id: 'normal',
      name: 'Scenario 1: Normal State',
      desc: 'Simulated baseline metrics',
      icon: ShieldCheck,
      color: 'green'
    },
    {
      id: 'high_cpu',
      name: 'Scenario 2: CPU Spike',
      desc: 'Simulated high-load state (>90%)',
      icon: Flame,
      color: 'amber'
    },
    {
      id: 'low_disk',
      name: 'Scenario 3: Disk Warning',
      desc: 'Simulated critical disk space (96%)',
      icon: Disc,
      color: 'red'
    }
  ];

  return (
    <div className="scenario-container">
      <div className="scenario-header-inline">
        <h3>Test & Evaluation Scenarios</h3>
        {isLoading && <span className="updating-indicator">Updating Scenario...</span>}
      </div>
      
      <div className="scenario-grid">
        {scenarios.map(sc => {
          const Icon = sc.icon;
          const isActive = currentScenario === sc.id;
          return (
            <button
              key={sc.id}
              disabled={isLoading}
              onClick={() => onScenarioChange(sc.id)}
              className={`scenario-btn btn-${sc.color} ${isActive ? 'active' : ''}`}
            >
              <div className="scenario-btn-icon">
                <Icon size={20} />
              </div>
              <div className="scenario-btn-text">
                <div className="scenario-btn-name">{sc.name}</div>
                <div className="scenario-btn-desc">{sc.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ScenarioSelector;
