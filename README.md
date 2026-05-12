# file-renamer

A lightweight Node.js + TypeScript utility that periodically renames files in a directory tree by applying configurable character replacement rules.

## Features

- Recursively scans a target directory and all subdirectories at any depth
- Applies ordered find-and-replace rules to filenames
- Supports removing characters by replacing with an empty string
- Skips directories — only filenames are modified
- Filters files by extension so certain types can be ignored
- Runs on a configurable cron schedule
- Runs once immediately on startup, then again on each scheduled interval

## Project Structure

```
file-renamer/
├── config.json       ← user configuration
├── src/
│   ├── index.ts      ← entry point and cron scheduler
│   ├── renamer.ts    ← recursive rename logic
│   ├── config.ts     ← config loader and validation
│   └── types.ts      ← TypeScript interfaces
├── package.json
└── tsconfig.json
```

## Configuration

All settings live in `config.json` at the project root.

```json
{
  "targetPath": "/path/to/your/files",
  "schedule": "*/10 * * * *",
  "replacements": [
    { "from": " ", "to": "_" },
    { "from": "(", "to": "" },
    { "from": ")", "to": "" }
  ],
  "ignoreExtensions": [".tmp", ".log"]
}
```

### Fields

| Field | Required | Description |
|---|---|---|
| `targetPath` | Yes | Absolute or relative path to the root directory to scan |
| `schedule` | Yes | Cron expression controlling how often the script runs |
| `replacements` | Yes | Ordered list of find/replace rules applied to each filename |
| `ignoreExtensions` | No | File extensions to skip (e.g. `[".jpg", ".png"]`). Omit to process all types |

### Replacements

Each entry in `replacements` has two fields:

| Field | Description |
|---|---|
| `from` | The character or string to find in a filename |
| `to` | The string to replace it with. Use `""` to remove the character entirely |

Rules are applied in the order they are listed. The file extension is never modified — replacements only apply to the base name.

### Schedule

The `schedule` field uses standard [cron syntax](https://en.wikipedia.org/wiki/Cron#Overview):

```
┌─ minute (0–59)
│  ┌─ hour (0–23)
│  │  ┌─ day of month (1–31)
│  │  │  ┌─ month (1–12)
│  │  │  │  ┌─ day of week (0–7, 0 and 7 = Sunday)
│  │  │  │  │
*  *  *  *  *
```

Common examples:

| Expression | Meaning |
|---|---|
| `*/10 * * * *` | Every 10 minutes |
| `0 * * * *` | Every hour |
| `0 2 * * *` | Every day at 2:00 AM |
| `0 0 * * 0` | Every Sunday at midnight |

### Ignored Extensions

Extensions in `ignoreExtensions` are case-insensitive and the leading dot is optional:

```json
"ignoreExtensions": [".jpg", "png", ".TMP"]
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm

### Installation

```bash
npm install
```

### Running

**Development** (uses `ts-node`, no build step needed):
```bash
npm run dev
```

**Production** (compile first, then run):
```bash
npm run build
npm start
```

## Behaviour Notes

- If a rename would result in a filename that already exists in the same directory, the file is skipped and a warning is logged.
- Symbolic links and other non-regular-file entries are ignored.
- The script logs each rename operation and any errors to the console.
# file-renamer
