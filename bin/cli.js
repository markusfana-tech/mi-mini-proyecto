#!/usr/bin/env node

import readline from 'readline';
import chalk from 'chalk';
import { createBackup, createDummyLogs, cleanLogs } from '../src/automation.js';
import { collectSystemMetrics } from '../src/monitoring.js';
import { fetchExternalData } from '../src/api.js';

const args = process.argv.slice(2);

async function handleCommand(command) {
  switch (command.toLowerCase()) {
    case 'backup':
      console.log(chalk.blue('\n=== [1] Starting Zip Backup ==='));
      try {
        const result = await createBackup();
        console.log(chalk.green(`Backup created successfully!`));
        console.log(chalk.gray(`Destination: ${result.path}`));
        console.log(chalk.gray(`Size: ${(result.size / 1024).toFixed(2)} KB`));
      } catch (err) {
        console.error(chalk.red(`Backup failed: ${err.message}`));
      }
      break;

    case 'clean':
      console.log(chalk.yellow('\n=== [2] Cleaning Old Log Files ==='));
      console.log(chalk.gray('Generating dummy logs first to demonstrate clean-up...'));
      createDummyLogs();
      console.log(chalk.green('Generated logs: app-info.log (fresh), app-debug-old.log (5m old), app-error-ancient.log (20m old).'));
      console.log(chalk.gray('Threshold: files older than 2 minutes will be removed.'));
      
      try {
        const result = cleanLogs();
        console.log(chalk.green(`Cleanup complete! Purged ${result.cleanedCount} files.`));
        if (result.filesRemoved.length > 0) {
          console.log(chalk.gray(`Removed: ${result.filesRemoved.join(', ')}`));
        } else {
          console.log(chalk.gray('No files matched the expiration criteria.'));
        }
      } catch (err) {
        console.error(chalk.red(`Cleanup failed: ${err.message}`));
      }
      break;

    case 'monitor':
      console.log(chalk.cyan('\n=== [3] System Monitoring Snapshot ==='));
      try {
        const stats = collectSystemMetrics();
        console.log(chalk.bold('OS:      '), chalk.gray(`${stats.os.platform} ${stats.os.release} (${stats.os.arch})`));
        console.log(chalk.bold('CPU:     '), chalk.gray(`${stats.cpu.model} (${stats.cpu.cores} Cores)`));
        console.log(chalk.bold('Memory:  '), chalk.gray(`Total: ${stats.memory.totalGb}GB | Free: ${stats.memory.freeGb}GB | Used: ${stats.memory.percentUsed}`));
        console.log(chalk.bold('Uptime:  '), chalk.gray(`${(stats.uptimeSeconds / 3600).toFixed(2)} hours`));
        console.log(chalk.green(`Metrics snapshot logged to: logs/system-metrics.json`));
      } catch (err) {
        console.error(chalk.red(`Monitoring failed: ${err.message}`));
      }
      break;

    case 'fetch-api':
      console.log(chalk.magenta('\n=== [4] Fetching External API Data ==='));
      try {
        const report = await fetchExternalData();
        console.log(chalk.green(`Fetched ${report.recordCount} items from the public API.`));
        console.log(chalk.gray(`Destination: reports/api-data.json`));
      } catch (err) {
        console.error(chalk.red(`API Fetch failed: ${err.message}`));
      }
      break;

    case 'all':
      console.log(chalk.bold.inverse('\n ====================================== '));
      console.log(chalk.bold.inverse('   RUNNING ALL AUTOMATION TASKS        '));
      console.log(chalk.bold.inverse(' ====================================== '));
      await handleCommand('backup');
      await handleCommand('clean');
      await handleCommand('monitor');
      await handleCommand('fetch-api');
      console.log(chalk.bold.inverse('\n ====================================== '));
      console.log(chalk.bold.inverse('   ALL AUTOMATION TASKS COMPLETED      '));
      console.log(chalk.bold.inverse(' ====================================== \n'));
      break;

    case 'help':
    default:
      showHelp();
      break;
  }
}

function showHelp() {
  console.log(chalk.bold('\nMinipro CLI Automation Utility'));
  console.log('Usage: node bin/cli.js [command]\n');
  console.log('Commands:');
  console.log(chalk.cyan('  backup'), '    Creates a ZIP archive of the src/ directory');
  console.log(chalk.cyan('  clean'), '     Simulates old logs creation and purges files older than 2 minutes');
  console.log(chalk.cyan('  monitor'), '   Captures CPU/Memory stats and logs them to system-metrics.json');
  console.log(chalk.cyan('  fetch-api'), ' Fetch TODO data from external web service API');
  console.log(chalk.cyan('  all'), '       Runs all tasks sequentially');
  console.log(chalk.cyan('  help'), '      Shows this help menu');
}

function startInteractiveMenu() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.clear();
  console.log(chalk.bold.blue('========================================'));
  console.log(chalk.bold.blue('   MINIPRO AUTOMATION & MONITORING      '));
  console.log(chalk.bold.blue('========================================'));
  console.log('1. Run Directory Backup');
  console.log('2. Simulate & Clean Up Old Logs');
  console.log('3. Log & View System Health Metrics');
  console.log('4. Fetch Data from Web API');
  console.log('5. Run All Automation Tasks');
  console.log('6. Exit');
  console.log(chalk.blue('========================================'));

  rl.question('Select an option (1-6): ', async (answer) => {
    rl.close();
    switch (answer.trim()) {
      case '1':
        await handleCommand('backup');
        break;
      case '2':
        await handleCommand('clean');
        break;
      case '3':
        await handleCommand('monitor');
        break;
      case '4':
        await handleCommand('fetch-api');
        break;
      case '5':
        await handleCommand('all');
        break;
      case '6':
        console.log(chalk.yellow('Goodbye!'));
        process.exit(0);
      default:
        console.log(chalk.red('Invalid option.'));
        break;
    }
    
    if (process.stdin.isTTY) {
      console.log('\nPress any key to return to menu...');
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.once('data', () => {
        process.stdin.setRawMode(false);
        startInteractiveMenu();
      });
    } else {
      console.log('\nExecution finished.');
      process.exit(0);
    }
  });
}

// Entrypoint decision
if (args.length > 0) {
  handleCommand(args[0]);
} else {
  startInteractiveMenu();
}
