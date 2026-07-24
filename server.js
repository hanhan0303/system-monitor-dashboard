import express from 'express';
import cors from 'cors';
import si from 'systeminformation';
import os from 'os';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory storage for rolling historical data (max 30 items)
let metricsHistory = [];
const HISTORY_LIMIT = 30;

// Active scenario: 'real', 'normal', 'high_cpu', 'low_disk'
let activeScenario = 'real';

// Helper to generate a timestamp in HH:mm:ss format
function getTimestamp() {
  const d = new Date();
  return d.toTimeString().split(' ')[0];
}

// Generate mock metric data based on the active scenario
function generateMockMetric(scenario, index = 0) {
  const time = getTimestamp();
  // Adjust time for history generation
  let timeStr = time;
  if (index > 0) {
    const d = new Date(Date.now() - index * 2000);
    timeStr = d.toTimeString().split(' ')[0];
  }

  const baseData = {
    timestamp: timeStr,
    os: {
      platform: process.platform,
      distro: 'MockOS',
      release: '1.0.0',
      arch: 'x64',
      hostname: 'MockServer-Demo',
      uptime: 3600 + (HISTORY_LIMIT - index) * 2
    },
    cpu: {
      manufacturer: 'Intel',
      brand: 'Core i7',
      cores: 8,
      speed: '3.60',
      load: 0,
      temp: 0
    },
    memory: {
      total: 16 * 1024 * 1024 * 1024, // 16GB
      used: 0,
      free: 0,
      percentage: 0
    },
    disk: {
      total: 512 * 1024 * 1024 * 1024, // 512GB
      used: 0,
      free: 0,
      percentage: 0
    },
    network: {
      rx_sec: 0,
      tx_sec: 0
    },
    processes: [
      { name: 'node', cpu: 1.2, mem: 2.1 },
      { name: 'chrome', cpu: 2.5, mem: 4.5 },
      { name: 'code', cpu: 0.8, mem: 3.2 },
      { name: 'system', cpu: 0.5, mem: 1.0 }
    ]
  };

  if (scenario === 'normal') {
    baseData.cpu.load = parseFloat((10 + Math.random() * 15).toFixed(1));
    baseData.cpu.temp = parseFloat((45 + Math.random() * 5).toFixed(1));
    baseData.memory.used = Math.floor((6.5 + Math.random() * 0.5) * 1024 * 1024 * 1024);
    baseData.memory.free = baseData.memory.total - baseData.memory.used;
    baseData.memory.percentage = parseFloat(((baseData.memory.used / baseData.memory.total) * 100).toFixed(1));
    baseData.disk.used = Math.floor(250 * 1024 * 1024 * 1024);
    baseData.disk.free = baseData.disk.total - baseData.disk.used;
    baseData.disk.percentage = parseFloat(((baseData.disk.used / baseData.disk.total) * 100).toFixed(1));
    baseData.network.rx_sec = parseFloat((100 * 1024 + Math.random() * 200 * 1024).toFixed(0)); // ~100-300 KB/s
    baseData.network.tx_sec = parseFloat((50 * 1024 + Math.random() * 100 * 1024).toFixed(0));
  } else if (scenario === 'high_cpu') {
    baseData.cpu.load = parseFloat((92 + Math.random() * 6).toFixed(1)); // 92-98%
    baseData.cpu.temp = parseFloat((82 + Math.random() * 6).toFixed(1)); // Hot!
    baseData.memory.used = Math.floor((13.8 + Math.random() * 0.4) * 1024 * 1024 * 1024); // ~85%+
    baseData.memory.free = baseData.memory.total - baseData.memory.used;
    baseData.memory.percentage = parseFloat(((baseData.memory.used / baseData.memory.total) * 100).toFixed(1));
    baseData.disk.used = Math.floor(250 * 1024 * 1024 * 1024);
    baseData.disk.free = baseData.disk.total - baseData.disk.used;
    baseData.disk.percentage = parseFloat(((baseData.disk.used / baseData.disk.total) * 100).toFixed(1));
    baseData.network.rx_sec = parseFloat((2 * 1024 * 1024 + Math.random() * 5 * 1024 * 1024).toFixed(0)); // Heavy traffic
    baseData.network.tx_sec = parseFloat((1 * 1024 * 1024 + Math.random() * 3 * 1024 * 1024).toFixed(0));
    baseData.processes[0].cpu = parseFloat((45 + Math.random() * 5).toFixed(1)); // Stress node process
    baseData.processes[1].cpu = parseFloat((30 + Math.random() * 5).toFixed(1)); // Stress chrome process
  } else if (scenario === 'low_disk') {
    baseData.cpu.load = parseFloat((15 + Math.random() * 10).toFixed(1));
    baseData.cpu.temp = parseFloat((48 + Math.random() * 4).toFixed(1));
    baseData.memory.used = Math.floor((7.5 + Math.random() * 0.5) * 1024 * 1024 * 1024);
    baseData.memory.free = baseData.memory.total - baseData.memory.used;
    baseData.memory.percentage = parseFloat(((baseData.memory.used / baseData.memory.total) * 100).toFixed(1));
    baseData.disk.used = Math.floor(492 * 1024 * 1024 * 1024); // ~96% usage
    baseData.disk.free = baseData.disk.total - baseData.disk.used;
    baseData.disk.percentage = parseFloat(((baseData.disk.used / baseData.disk.total) * 100).toFixed(1));
    baseData.network.rx_sec = parseFloat((80 * 1024 + Math.random() * 50 * 1024).toFixed(0));
    baseData.network.tx_sec = parseFloat((40 * 1024 + Math.random() * 30 * 1024).toFixed(0));
  }

  return baseData;
}

// Generate history for the mock scenario
function initializeMockHistory(scenario) {
  metricsHistory = [];
  for (let i = HISTORY_LIMIT - 1; i >= 0; i--) {
    metricsHistory.push(generateMockMetric(scenario, i));
  }
}

// Get real system metrics asynchronously
async function getRealSystemMetrics() {
  try {
    const osInfo = await si.osInfo();
    const currentLoad = await si.currentLoad();
    const mem = await si.mem();
    const fsSize = await si.fsSize();
    const cpu = await si.cpu();
    const cpuTemp = await si.cpuTemperature();
    const networkStats = await si.networkStats();
    const processes = await si.processes();

    // Select primary disk or compute totals
    const mainDisk = fsSize.find(d => d.mount === '/' || d.mount === 'C:') || fsSize[0] || {
      size: 100 * 1024 * 1024 * 1024,
      used: 50 * 1024 * 1024 * 1024,
      use: 50
    };

    // Process network stats
    const primaryNet = networkStats[0] || { rx_sec: 0, tx_sec: 0 };

    // Format top processes
    const topProcesses = (processes.list || [])
      .slice(0, 5)
      .map(p => ({
        name: p.name,
        cpu: parseFloat(p.cpu.toFixed(1)),
        mem: parseFloat(p.mem.toFixed(1))
      }));

    return {
      timestamp: getTimestamp(),
      os: {
        platform: osInfo.platform,
        distro: osInfo.distro,
        release: osInfo.release,
        arch: osInfo.arch,
        hostname: osInfo.hostname,
        uptime: os.uptime()
      },
      cpu: {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        cores: cpu.cores,
        speed: cpu.speed,
        load: parseFloat(currentLoad.currentLoad.toFixed(1)),
        temp: parseFloat((cpuTemp.main || 45 + Math.random() * 5).toFixed(1)) // Fallback temp if not supported
      },
      memory: {
        total: mem.total,
        used: mem.active || mem.used,
        free: mem.free,
        percentage: parseFloat((( (mem.active || mem.used) / mem.total) * 100).toFixed(1))
      },
      disk: {
        total: mainDisk.size,
        used: mainDisk.used,
        free: mainDisk.size - mainDisk.used,
        percentage: parseFloat(mainDisk.use.toFixed(1))
      },
      network: {
        rx_sec: primaryNet.rx_sec > 0 ? parseFloat(primaryNet.rx_sec.toFixed(0)) : 0,
        tx_sec: primaryNet.tx_sec > 0 ? parseFloat(primaryNet.tx_sec.toFixed(0)) : 0
      },
      processes: topProcesses
    };
  } catch (error) {
    console.error('Error fetching real system metrics:', error);
    return generateMockMetric('normal');
  }
}

// Background task to gather stats every 2 seconds
setInterval(async () => {
  let newMetric;
  if (activeScenario === 'real') {
    newMetric = await getRealSystemMetrics();
  } else {
    newMetric = generateMockMetric(activeScenario);
  }

  metricsHistory.push(newMetric);
  if (metricsHistory.length > HISTORY_LIMIT) {
    metricsHistory.shift();
  }
}, 2000);

// Initialize historical data
if (activeScenario === 'real') {
  // Grab a fast mock startup history first, which gets updated with real stats
  initializeMockHistory('normal');
} else {
  initializeMockHistory(activeScenario);
}

// REST Endpoints
app.get('/api/metrics', async (req, res) => {
  let current;
  if (activeScenario === 'real') {
    current = await getRealSystemMetrics();
  } else {
    current = generateMockMetric(activeScenario);
  }
  res.json(current);
});

app.get('/api/history', (req, res) => {
  res.json(metricsHistory);
});

app.get('/api/scenario', (req, res) => {
  res.json({ scenario: activeScenario });
});

app.post('/api/scenario', (req, res) => {
  const { scenario } = req.body;
  if (['real', 'normal', 'high_cpu', 'low_disk'].includes(scenario)) {
    activeScenario = scenario;
    initializeMockHistory(scenario);
    console.log(`Scenario switched to: ${scenario}`);
    res.json({ success: true, scenario: activeScenario });
  } else {
    res.status(400).json({ error: 'Invalid scenario type' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`  System Monitor API Server running!`);
  console.log(`  Port: ${PORT}`);
  console.log(`  Test scenarios endpoint: POST /api/scenario`);
  console.log(`=========================================`);
});
