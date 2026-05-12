import fs from "fs";
import path from "path";
import { Config } from "./types";

const CONFIG_PATH = path.resolve(__dirname, "..", "config.json");

export function loadConfig(): Config {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Config file not found at: ${CONFIG_PATH}`);
  }

  const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
  const parsed = JSON.parse(raw) as Config;

  if (!parsed.targetPath) {
    throw new Error('Config is missing required field "targetPath"');
  }
  if (!parsed.schedule) {
    throw new Error('Config is missing required field "schedule"');
  }
  if (!Array.isArray(parsed.replacements)) {
    throw new Error('Config is missing required field "replacements"');
  }
  if (parsed.replacements.some((r) => typeof r.from !== "string" || typeof r.to !== "string")) {
    throw new Error('Each replacement must have string "from" and "to" fields');
  }

  // Normalise extensions to lowercase with a leading dot
  if (parsed.ignoreExtensions) {
    parsed.ignoreExtensions = parsed.ignoreExtensions.map((ext) => {
      const normalised = ext.toLowerCase();
      return normalised.startsWith(".") ? normalised : `.${normalised}`;
    });
  }

  return parsed;
}
