// Verifies the project is JavaScript-only: no .ts/.tsx sources, no tsconfig,
// and no TypeScript dependency declared in package.json.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const ignored = new Set(["node_modules", ".next", ".git", "out", "build", ".vercel"]);
const offenders = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|mts|cts)$/.test(entry.name) || entry.name === "tsconfig.json") {
      offenders.push(path.relative(root, full));
    }
  }
}

walk(root);

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const tsDeps = Object.keys(deps).filter((name) => name === "typescript" || name.startsWith("@types/"));

if (offenders.length || tsDeps.length) {
  if (offenders.length) console.error("TypeScript files found:\n  " + offenders.join("\n  "));
  if (tsDeps.length) console.error("TypeScript dependencies declared: " + tsDeps.join(", "));
  process.exit(1);
}

console.log("✓ JavaScript-only: no .ts/.tsx files, no tsconfig.json, no TypeScript dependencies.");
