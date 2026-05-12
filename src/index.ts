import path from "path";
import cron from "node-cron";
import { loadConfig } from "./config";
import { renameFiles } from "./renamer";

function run(): void {
  const config = loadConfig();
  const targetPath = path.resolve(config.targetPath);

  console.log(`[file-renamer] Starting — target: ${targetPath}`);
  renameFiles(targetPath, config);
  console.log("[file-renamer] Done.");
}

// Load config once up-front to validate it and read the schedule
const config = loadConfig();
const { schedule } = config;

if (!cron.validate(schedule)) {
  console.error(`[file-renamer] Invalid cron expression in config: "${schedule}"`);
  process.exit(1);
}

console.log(`[file-renamer] Scheduler started. Cron: "${schedule}"`);

// Run immediately on startup, then on schedule
run();

cron.schedule(schedule, () => {
  run();
});
