import fs from 'fs';
import path from 'path';
import { config } from '../config.js';

/**
 * Fetches JSON placeholder data and saves a local report.
 * @returns {Promise<object>} The stored report metadata and entries.
 */
export async function fetchExternalData() {
  // Ensure destination directory exists
  fs.mkdirSync(config.reportsDir, { recursive: true });
  
  const reportPath = path.join(config.reportsDir, 'api-data.json');
  
  if (typeof fetch === 'undefined') {
    throw new Error('Native fetch is not available. Please run this tool on Node.js v18 or later.');
  }

  const response = await fetch(config.apiUrl);
  if (!response.ok) {
    throw new Error(`HTTP Error response from API: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  const reportPayload = {
    fetchedAt: new Date().toISOString(),
    apiUrl: config.apiUrl,
    recordCount: Array.isArray(data) ? data.length : 1,
    data: data
  };

  fs.writeFileSync(reportPath, JSON.stringify(reportPayload, null, 2), 'utf8');

  return reportPayload;
}
