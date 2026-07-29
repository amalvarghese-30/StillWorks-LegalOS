import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const routesDir = join(__dirname, "..", "src", "routes");
const files = readdirSync(routesDir).filter((f) => f.endsWith(".tsx") && f !== "index.tsx" && f !== "chat.tsx");

let converted = 0;
let skipped = 0;

for (const file of files) {
  const filePath = join(routesDir, file);
  let content = readFileSync(filePath, "utf-8");

  // Skip files already converted (no createFileRoute)
  if (!content.includes("createFileRoute")) {
    skipped++;
    continue;
  }

  // 1. Remove `import { createFileRoute } from "@tanstack/react-router";` (standalone)
  content = content.replace(
    /^import\s*\{\s*createFileRoute\s*\}\s*from\s*"@tanstack\/react-router";\s*\n/gm,
    ""
  );

  // 2. For combined imports: `import { createFileRoute, Link } from "@tanstack/react-router"`
  content = content.replace(
    /^import\s*\{\s*createFileRoute\s*,\s*(\w+)\s*\}\s*from\s*"@tanstack\/react-router";\s*\n/gm,
    (match, remaining) => `import { ${remaining} } from "react-router-dom";\n`
  );

  // 3. Check if Route.useParams is used
  const needsUseParams = content.includes("Route.useParams()");

  // 4. Remove the entire Route export block (non-greedy match to closing `});`)
  content = content.replace(
    /export const Route = createFileRoute\(.+?\}\);\s*\n/gs,
    ""
  );

  // 5. Replace `Route.useParams()` with `useParams()`
  if (needsUseParams) {
    content = content.replace(/Route\.useParams\(\)/g, "useParams()");
    // Add useParams to react import
    content = content.replace(
      /import\s*\{([^}]*)\}\s*from\s*"react";/,
      (match, existing) => {
        const imports = existing.split(",").map((s) => s.trim()).filter(Boolean);
        if (!imports.includes("useParams")) {
          imports.push("useParams");
        }
        return `import { ${imports.join(", ")} } from "react";`;
      }
    );
  }

  // 6. Replace `function ComponentName()` with `export default function ComponentName()`
  content = content.replace(
    /^(function\s+(\w+)\s*[<(])/gm,
    (match, funcDecl, name) => {
      // Don't export helper sub-components (lowercase start)
      if (name[0] === name[0].toLowerCase()) return match;
      // Don't export if already has export default
      const lines = content.substring(0, content.indexOf(match));
      if (lines.trimEnd().endsWith("export default")) return match;
      return `export default ${match}`;
    }
  );

  // Clean up: remove multiple blank lines
  content = content.replace(/\n{3,}/g, "\n\n");

  // Clean up: remove leading blank lines
  content = content.replace(/^\n+/, "");

  writeFileSync(filePath, content);
  console.log(`✓ ${file}`);
  converted++;
}

console.log(`\nConverted: ${converted}, Skipped (already done): ${skipped}`);
