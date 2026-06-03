import fs from 'fs';
import path from 'path';
import os from 'os';
import { config } from '../config.js';

/**
 * Collects system hardware and OS metrics, appends them to a log file, and returns the snapshot.
 * @returns {object} The collected metrics snapshot
 */
export function collectSystemMetrics() {
  // Ensure the logs directory exists
  fs.mkdirSync(config.logsDir, { recursive: true });

  const metricsPath = path.join(config.logsDir, 'system-metrics.json');
  
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;
  const memoryUsagePercent = ((usedMemory / totalMemory) * 100).toFixed(2);
  
  const cpus = os.cpus();
  const cpuModel = cpus.length > 0 ? cpus[0].model : 'Unknown CPU';
  const cpuCores = cpus.length;

  const currentSnapshot = {
    timestamp: new Date().toISOString(),
    os: {
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
      hostname: os.hostname(),
    },
    cpu: {
      model: cpuModel,
      cores: cpuCores,
      speedMhz: cpus.length > 0 ? cpus[0].speed : 'Unknown',
    },
    memory: {
      totalGb: (totalMemory / (1024 ** 3)).toFixed(2),
      freeGb: (freeMemory / (1024 ** 3)).toFixed(2),
      usedGb: (usedMemory / (1024 ** 3)).toFixed(2),
      percentUsed: `${memoryUsagePercent}%`,
    },
    uptimeSeconds: Math.floor(os.uptime()),
  };

  let metricsHistory = [];
  if (fs.existsSync(metricsPath)) {
    try {
      const fileData = fs.readFileSync(metricsPath, 'utf8');
      metricsHistory = JSON.parse(fileData);
      if (!Array.isArray(metricsHistory)) {
        metricsHistory = [];
      }
    } catch (err) {
      // If JSON is malformed, start fresh
      metricsHistory = [];
    }
  }

  // Push new snapshot and keep history size limited to 50 records
  metricsHistory.push(currentSnapshot);
  if (metricsHistory.length > 50) {
    metricsHistory.shift();
  }

  fs.writeFileSync(metricsPath, JSON.stringify(metricsHistory, null, 2), 'utf8');

  return currentSnapshot;
}
