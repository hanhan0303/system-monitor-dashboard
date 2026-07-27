# PulseMonitor - 即時系統效能監控儀表板 (Real-Time System Metrics Dashboard)

PulseMonitor 是一款現代化、高響應性的即時系統效能與硬體監控儀表板。專案結合 Node.js (Express) 後端 API 伺服器擷取本機真實硬體資訊，並搭配 React (TypeScript) + Vite 打造現代扁平化（Flat Design）風格的雙色橘黃監控介面。

🌐 **線上 Demo 預覽**：[https://hanhan0303.github.io/system-monitor-dashboard/](https://hanhan0303.github.io/system-monitor-dashboard/)

---

## 🛠️ 環境需求 (Prerequisites)

在開始安裝前，請確認您的電腦已安裝以下開發環境：

* **Node.js**：`v18.0.0` 或以上版本
* **npm**：`v9.0.0` 或以上版本
* *(若使用 nvm 版本管理工具，請先執行 `nvm use <version>` 啟用 Node 環境)*

---

## 📥 安裝與啟動流程 (Installation & Setup)

請按照以下步驟完成套件安裝與系統啟動：

### 1. 下載專案與切換目錄
```bash
git clone https://github.com/hanhan0303/system-monitor-dashboard.git
cd system-monitor-dashboard
```

### 2. 安裝專案依賴套件
在專案根目錄下執行以下命令，自動安裝前端（React, Recharts, Lucide Icons）與後端（Express, CORS, SystemInformation）所需的 Node 模組：

```bash
npm install
```

### 3. 啟動後端 API 伺服器
開啟第一個終端機視窗，執行以下命令啟動後端服務。伺服器預設將於 `http://localhost:5000` 運行，負責擷取本機實時系統指標或處理測試情境切換：

```bash
node server.js
```

### 4. 啟動前端開發介面
開啟第二個終端機視窗，執行以下命令啟動 Vite 前端開發伺服器：

```bash
npm start
```
*（或執行 `npm run dev`）*

執行成功後，終端機會顯示存取網址，預設可於瀏覽器中開啟 `http://localhost:5173/system-monitor-dashboard/` 進行預覽。

---

## ⚙️ 專案常用指令 (NPM Scripts)

| 指令 | 說明 |
| :--- | :--- |
| `node server.js` | 啟動後端 Express API 伺服器 (Port: 5000) |
| `npm start` / `npm run dev` | 啟動前端 Vite 本地開發伺服器 (Port: 5173) |
| `npm run build` | 建置前端生產環境靜態檔案至 `dist` 目錄 |
| `npm run deploy` | 自動打包並將 `dist` 部署發布至 GitHub Pages |

---

## 📊 主要功能亮點 (Core Features)

1. **即時硬體指標監控**：即時顯示 CPU 使用率、記憶體容量、硬碟空間與網路下載/上傳即時速率。
2. **歷史趨勢圖表 (Real-Time Area Chart)**：動態折線填滿圖表，滾動展示近 30 次採樣歷史紀錄（每 2 秒自動更新）。
3. **Top 資源占用程序列表**：即時列出目前占用 CPU 與記憶體前 5 大主要系統程序。
4. **閾值自動告警 (Threshold Alerts)**：當 CPU 使用率過高或硬碟剩餘空間不足時，自動觸發醒目的警示提示。
5. **互動式測試情境列 (Test Scenarios)**：提供單擊切換功能（本機真實數據、正常基準狀態、CPU 高負載飆升、硬碟空間告急），方便測試與展示評估。

---

## 🎨 設計系統與樣式風格

* **視覺風格**：採用現代扁平化設計 (Flat Design) 搭配活力橘黃雙色主題 (Vivid Orange & Sunshine Yellow)。
* **排版架構**：採用控制台模組化 Bento Grid 排版，資訊層次分明且具備高度響應式適應力（Responsive Mobile Layout）。

---

## 🔗 相關連結

* **GitHub Pages 部署網址**：[https://hanhan0303.github.io/system-monitor-dashboard/](https://hanhan0303.github.io/system-monitor-dashboard/)
* **GitHub 專案儲存庫**：[https://github.com/hanhan0303/system-monitor-dashboard](https://github.com/hanhan0303/system-monitor-dashboard)
