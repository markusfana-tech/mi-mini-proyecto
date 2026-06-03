import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  // Source folder to backup (we will backup our own source files for demonstration)
  backupSourceDir: path.join(__dirname, 'src'),
  
  // Destination folder for the zip backups
  backupDestDir: path.join(__dirname, 'backups'),
  
  // Logs directory (for metrics and clean-up demonstration)
  logsDir: path.join(__dirname, 'logs'),
  
  // Simulated logs directory (for testing the cleanup of old logs)
  tempLogsDir: path.join(__dirname, 'logs', 'temp_logs'),
  
  // Threshold for log cleanup (files older than 2 minutes in tempLogsDir will be deleted for demo purposes)
  cleanupThresholdMs: 2 * 60 * 1000, // 2 minutes (ideal for instant demonstration)
  
  // Threshold in days for production
  cleanupThresholdDays: 7,
  
  // Destination for API reports
  reportsDir: path.join(__dirname, 'reports'),
  
  // Public API to fetch data from
  apiUrl: 'https://jsonplaceholder.typicode.com/todos?_limit=10'
};
