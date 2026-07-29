import { readFileSync, writeFileSync } from "fs";

const files = `
src/routes/admin.backup.tsx
src/routes/admin.collaboration.tsx
src/routes/admin.email.tsx
src/routes/admin.health.tsx
src/routes/cases.$id.tsx
src/routes/cases.tsx
src/routes/clients.$id.tsx
src/routes/clients.tsx
src/routes/devices.tsx
src/routes/documents.tsx
src/routes/employees.$id.tsx
src/routes/notifications.tsx
src/routes/print.case.$id.tsx
src/routes/reports.tsx
src/routes/settings.tsx
src/routes/storage.tsx
src/routes/tasks.tsx
src/routes/user-settings.tsx
`.trim().split("\n").map(s => s.trim()).filter(Boolean);

for (const file of files) {
  let content = readFileSync(file, "utf-8");

  // Find the FIRST export default function — keep it
  // Replace all subsequent export default function → function
  let found = false;
  content = content.replace(/export default function /g, (match) => {
    if (!found) {
      found = true;
      return match; // keep first
    }
    return "function "; // remove export default from rest
  });

  writeFileSync(file, content);
  console.log(`✓ ${file}`);
}
console.log("\nDone.");
