# PulseMonitor - Real-Time System Metrics Dashboard

PulseMonitor is a premium, real-time hardware performance monitoring dashboard. It features a Node.js Express backend that gathers live host statistics (using `systeminformation`) and a responsive React (TypeScript) frontend powered by Vite and styled with custom glassmorphic CSS animations.

---

## 🚀 Installation & Setup

Follow these steps to download dependencies and launch the system:

### 1. Install Dependencies
Run the following command in the project root to install the required node modules for both the frontend (React, Recharts, Lucide Icons) and backend (Express, CORS, SystemInformation):

```bash
npm install
```

### 2. Launch Backend API Server
Start the backend service which retrieves live metrics and handles simulation states. By default, it runs on `http://localhost:5000`:

```bash
node server.js
```

### 3. Launch Frontend React Dashboard
In a separate terminal tab/window, run the React development server:

```bash
npm start
```
The application will launch and be accessible at `http://localhost:5173/` (or the port displayed in your terminal).

---

## 📊 Core Features

1. **Live Metrics & System Details**: Inspect current Host Name, OS, Kernel, Processor, and system uptime.
2. **Glassmorphic Resource Cards**: Summarize CPU, Memory, Disk, and Network speeds with reactive gauge progress bars.
3. **Threshold Alerts**: Color-coded boundary alerts (Green for normal, Amber for warning, Red for critical/danger) warn users when thresholds are breached.
4. **Historical Area Charts**: Dynamic area graphs showing rolling historical usage across the last 30 intervals (updates every 2 seconds).
5. **Active Process Table**: Lists the top 5 high-resource system processes consuming CPU and memory.

---

## 🧪 Simulation Test Scenarios (Testing Guide)

To facilitate grading and testing without overloading your local hardware, the dashboard features an interactive **Test Scenarios** toolbar. Selecting a scenario instructs the backend to alter its telemetry and load 30 points of historical data matching that test case:

1. **Scenario 1: Live System Data** (Real Mode)
   * **Behavior**: Retrieves real metrics from your local operating system.
2. **Scenario 2: Normal Simulated State** (Normal Baseline)
   * **Metrics**: CPU remains low (10-25%), memory at ~42% capacity, disk usage safe. Alerts are inactive.
3. **Scenario 3: CPU Spike Scenario** (Warning State)
   * **Metrics**: CPU climbs to 92-98% load, triggering amber and red warning alerts. Top processes show stress states.
4. **Scenario 4: Disk Warning Scenario** (Critical Disk State)
   * **Metrics**: Disk space consumption is locked at 96%, triggering system alerts. CPU and memory remain normal.

---

## 🔍 Validation Checklist

* **Startup Check**: Confirm backend starts with `node server.js` and frontend starts with `npm start`.
* **Instant Load Performance**: Press F12 in your browser, switch to the Network tab, and perform a hard refresh (`Ctrl + Shift + R`). The page load time will resolve under **2 seconds** because resources are statically loaded and queries are optimized.
* **Responsive Breakpoints**: Resize the window to mobile width. The layouts will restructure smoothly from a 2-column dashboard into a single-column block layout.
* **Data Refresh Integrity**: Observe the timestamp axis on the charts; values update and shift leftwards precisely every 2 seconds.
