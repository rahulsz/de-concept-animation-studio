import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function resolvePython() {
  const candidates = [
    process.env.DE_PYTHON,
    path.join(rootDir, ".venv", "Scripts", "python.exe"),
    path.join(rootDir, ".venv", "bin", "python"),
    "python3",
    "python",
    "py",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (bin.includes(path.sep) || bin.includes("/")) {
      if (fs.existsSync(bin)) return bin;
      continue;
    }
    const probe = spawnSync(bin, ["--version"], { stdio: "ignore" });
    if (probe.status === 0) return bin;
  }
  console.error("Could not find a working Python interpreter (.venv, python3, python, or py).");
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: node scripts/run_py.mjs <script.py> [args...]");
  process.exit(1);
}

const py = resolvePython();
const res = spawnSync(py, ["-u", ...args], { cwd: rootDir, stdio: "inherit" });
process.exit(res.status ?? 1);
