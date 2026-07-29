import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const routesDir = join(__dirname, "..", "src", "routes");
const componentsDir = join(__dirname, "..", "src", "components");

function processFiles(dir) {
  const files = readdirSync(dir).filter(f => f.endsWith(".tsx"));
  for (const file of files) {
    const filePath = join(dir, file);
    let content = readFileSync(filePath, "utf-8");
    let changed = false;

    // 1. Fix `import { useParams } from "react"` → `import { useParams } from "react-router-dom"`
    if (content.includes('import { useParams } from "react"')) {
      content = content.replace(
        'import { useParams } from "react"',
        'import { useParams } from "react-router-dom"'
      );
      console.log(`  [useParams fix] ${file}`);
      changed = true;
    }

    // 2. Fix `navigate({ to: ... })` → `navigate(...)` patterns
    if (content.match(/navigate\(\s*\{\s*to:/)) {
      content = content.replace(
        /navigate\(\s*\{\s*to:\s*([^}]+)\}\s*\)/g,
        (match, dest) => {
          console.log(`  [navigate fix] ${file}: ${match.trim()} → navigate(${dest.trim()})`);
          return `navigate(${dest.trim()})`;
        }
      );
      changed = true;
    }

    if (changed) {
      writeFileSync(filePath, content);
      console.log(`  ✓ saved`);
    }
  }
}

processFiles(routesDir);
processFiles(componentsDir);
console.log("\nDone.");
