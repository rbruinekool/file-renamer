import fs from "fs";
import path from "path";
import { Config } from "./types";

/**
 * Apply all replacements to a filename stem (name without extension).
 * Replacements are applied in the order they are defined in the config.
 */
function applyReplacements(name: string, config: Config): string {
  let result = name;
  for (const { from, to } of config.replacements) {
    // Escape special regex characters in the search string
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(escaped, "g"), to);
  }
  return result;
}

/**
 * Recursively walk a directory and rename files according to the config.
 * Directories themselves are never renamed.
 * Returns the total number of files successfully renamed.
 */
export function renameFiles(dirPath: string, config: Config): number {
  let count = 0;
  let entries: fs.Dirent[];

  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch (err) {
    console.error(`[file-renamer] Cannot read directory: ${dirPath}`, err);
    return count;
  }

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      // Recurse into subdirectory — directories are never renamed
      count += renameFiles(fullPath, config);
      continue;
    }

    if (!entry.isFile()) {
      // Skip symlinks, sockets, etc.
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    const ignoreExtensions = config.ignoreExtensions ?? [];

    if (ignoreExtensions.includes(ext)) {
      continue;
    }

    // Apply replacements only to the base name, keeping the extension intact
    const baseName = path.basename(entry.name, ext);
    const newBaseName = applyReplacements(baseName, config);

    if (newBaseName === baseName) {
      // Nothing changed — skip
      continue;
    }

    const newName = newBaseName + ext;
    const newFullPath = path.join(dirPath, newName);

    if (fs.existsSync(newFullPath)) {
      console.warn(
        `[file-renamer] Skipping "${entry.name}" — target "${newName}" already exists in ${dirPath}`
      );
      continue;
    }

    try {
      fs.renameSync(fullPath, newFullPath);
      console.log(`[file-renamer] Renamed: "${entry.name}" → "${newName}" (${dirPath})`);
      count++;
    } catch (err) {
      console.error(`[file-renamer] Failed to rename "${entry.name}":`, err);
    }
  }

  return count;
}
