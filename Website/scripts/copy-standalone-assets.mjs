// Next's standalone output does not include static assets; copy them in so
// `node .next/standalone/server.js` serves CSS, JS chunks and /public files.
import { cpSync, existsSync } from "node:fs";

const standalone = ".next/standalone";
if (!existsSync(standalone)) {
  console.error("No .next/standalone folder found. Is output: 'standalone' set in next.config.ts?");
  process.exit(1);
}

cpSync(".next/static", `${standalone}/.next/static`, { recursive: true });
if (existsSync("public")) cpSync("public", `${standalone}/public`, { recursive: true });

console.log("Copied static assets into .next/standalone");
