// Preloaded by `npm run develop` (node -r) to load .env.development into
// process.env before Gatsby starts, so Gatsby and every process it spawns see
// it. Same rules as the env-cmd package this replaces: `#` comment lines and
// blank lines are skipped, keys/values are trimmed, one pair of surrounding
// quotes is removed, `\n` becomes a newline, and file values override
// variables already set in the shell.
const fs = require("fs");
const path = require("path");

const envFile = path.resolve(process.cwd(), ".env.development");
if (!fs.existsSync(envFile)) {
  console.error(`Invalid env file path (${envFile}).`);
  process.exit(1);
}

const contents = fs.readFileSync(envFile, "utf8").replace(/^#.*$/gm, "");
for (const [, key, value] of contents.matchAll(/^(.+?)=(.*)$/gm)) {
  process.env[key.trim()] = value
    .trim()
    .replace(/(^['"]|['"]$)/g, "")
    .replace(/\\n/g, "\n");
}
