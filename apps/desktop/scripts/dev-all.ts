import { spawn } from "node:child_process";

const api = spawn("pnpm", ["dev:api"], {
  cwd: process.cwd(),
  stdio: "inherit",
  shell: process.platform === "win32",
});

const ui = spawn("pnpm", ["dev"], {
  cwd: process.cwd(),
  stdio: "inherit",
  shell: process.platform === "win32",
});

const shutdown = () => {
  api.kill();
  ui.kill();
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
api.on("exit", (code) => {
  if (code !== 0) {
    ui.kill();
    process.exitCode = code ?? 1;
  }
});
ui.on("exit", (code) => {
  if (code !== 0) {
    api.kill();
    process.exitCode = code ?? 1;
  }
});

