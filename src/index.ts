import path from "path";
import cron from "node-cron";
import { CronExpressionParser } from "cron-parser";
import { loadConfig } from "./config";
import { renameFiles } from "./renamer";

function nextRunLabel(schedule: string): string {
  const next = CronExpressionParser.parse(schedule).next().toDate();
  return next.toLocaleString();
}

function run(): void {
  const config = loadConfig();
  const targetPath = path.resolve(config.targetPath);

  console.log(`[file-renamer] Starting — target: ${targetPath}`);
  const renamed = renameFiles(targetPath, config);
  console.log(`[file-renamer] Done. Files renamed: ${renamed}`);
  console.log(`[file-renamer] Next run: ${nextRunLabel(config.schedule)}`);
}

// Load config once up-front to validate it and read the schedule
const config = loadConfig();
const { schedule } = config;

if (!cron.validate(schedule)) {
  console.error(`[file-renamer] Invalid cron expression in config: "${schedule}"`);
  process.exit(1);
}

console.log(`[file-renamer] Scheduler started. Cron: "${schedule}"`);
console.log(`[file-renamer] Next run: ${nextRunLabel(schedule)}`);

// Run immediately on startup, then on schedule
run();

cron.schedule(schedule, () => {
  run();
});
