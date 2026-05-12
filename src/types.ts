export interface Replacement {
  /** The character or string to find */
  from: string;
  /** The character or string to replace with. Use "" to remove. */
  to: string;
}

export interface Config {
  /** Absolute or relative path to the directory to scan */
  targetPath: string;
  /** Cron expression for how often the script runs (e.g. "0 * * * *" = every hour) */
  schedule: string;
  /** Ordered list of find/replace rules applied to each filename */
  replacements: Replacement[];
  /**
   * File extensions to ignore (e.g. [".tmp", ".log"]).
   * Leave empty or omit to process all file types.
   */
  ignoreExtensions?: string[];
}
