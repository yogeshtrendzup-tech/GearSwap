import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const rootDir = process.cwd();
const userDir = path.join(rootDir, "Frontend", "User");
const adminDir = path.join(rootDir, "Frontend", "Admin");
const outDir = path.join(rootDir, "dist");
const adminOutDir = path.join(outDir, "admin");

const run = (cmd, cwd) => {
  console.log(`\n> ${cmd} (in ${path.relative(rootDir, cwd) || "."})`);
  execSync(cmd, { cwd, stdio: "inherit" });
};

// Build User & Admin frontends
run("npm run build", userDir);
run("npm run build", adminDir);

// Prepare unified dist/ output directory
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

fs.cpSync(path.join(userDir, "dist"), outDir, { recursive: true });
fs.cpSync(path.join(adminDir, "dist"), adminOutDir, { recursive: true });

console.log("\nUnified Vercel build output ready at ./dist (User at /, Admin at /admin/)");
