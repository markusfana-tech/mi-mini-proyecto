import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { config } from '../config.js';

/**
 * Creates a zip backup of the configured source directory.
 * @returns {Promise<{path: string, name: string, size: number}>}
 */
export function createBackup() {
  return new Promise((resolve, reject) => {
    // Ensure source directory exists. If it doesn't, we will create a dummy file inside it
    // just so the archiver has something to back up.
    if (!fs.existsSync(config.backupSourceDir)) {
      fs.mkdirSync(config.backupSourceDir, { recursive: true });
      fs.writeFileSync(
        path.join(config.backupSourceDir, 'hello-world.js'),
        '// Auto-generated source file for testing backups\nconsole.log("Hello from minipro!");\n'
      );
    }

    fs.mkdirSync(config.backupDestDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const zipFileName = `backup-${timestamp}.zip`;
    const zipFilePath = path.join(config.backupDestDir, zipFileName);

    const output = fs.createWriteStream(zipFilePath);
    const archive = archiver('zip', {
      zlib: { level: 9 } // Max compression
    });

    output.on('close', () => {
      resolve({
        path: zipFilePath,
        name: zipFileName,
        size: archive.pointer()
      });
    });

    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') {
        console.warn('Backup warning:', err);
      } else {
        reject(err);
      }
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);

    // Compress the files from the source directory
    archive.directory(config.backupSourceDir, false);

    archive.finalize();
  });
}

/**
 * Helper to generate dummy logs with different timestamps to test clean-up.
 */
export function createDummyLogs() {
  fs.mkdirSync(config.tempLogsDir, { recursive: true });
  
  const now = Date.now();

  // 1. Fresh log (0 minutes old)
  fs.writeFileSync(
    path.join(config.tempLogsDir, 'app-info.log'),
    `[${new Date().toISOString()}] INFO: Application started successfully.\n`
  );

  // 2. Old log (5 minutes old -> exceeds 2 min threshold)
  const oldPath = path.join(config.tempLogsDir, 'app-debug-old.log');
  fs.writeFileSync(
    oldPath,
    `[${new Date(now - 5 * 60 * 1000).toISOString()}] DEBUG: Verbose database logging enabled.\n`
  );
  const oldTime = (now - 5 * 60 * 1000) / 1000;
  fs.utimesSync(oldPath, oldTime, oldTime);

  // 3. Ancient log (20 minutes old -> exceeds 2 min threshold)
  const ancientPath = path.join(config.tempLogsDir, 'app-error-ancient.log');
  fs.writeFileSync(
    ancientPath,
    `[${new Date(now - 20 * 60 * 1000).toISOString()}] ERROR: Connection timeout on port 5432.\n`
  );
  const ancientTime = (now - 20 * 60 * 1000) / 1000;
  fs.utimesSync(ancientPath, ancientTime, ancientTime);
}

/**
 * Cleans up files in the temporary logs directory that are older than the threshold.
 * @returns {{cleanedCount: number, filesRemoved: string[]}}
 */
export function cleanLogs() {
  if (!fs.existsSync(config.tempLogsDir)) {
    return { cleanedCount: 0, filesRemoved: [] };
  }

  const files = fs.readdirSync(config.tempLogsDir);
  const now = Date.now();
  let cleanedCount = 0;
  const filesRemoved = [];

  for (const file of files) {
    const filePath = path.join(config.tempLogsDir, file);
    const stats = fs.statSync(filePath);
    const ageMs = now - stats.mtimeMs;

    if (ageMs > config.cleanupThresholdMs) {
      fs.unlinkSync(filePath);
      cleanedCount++;
      filesRemoved.push(file);
    }
  }

  return { cleanedCount, filesRemoved };
}
