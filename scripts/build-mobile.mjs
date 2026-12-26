import { spawn } from "node:child_process";

const env = { ...process.env, CAPACITOR_BUILD: "1" };

for (const [command, args] of [
  ["next", ["build"]],
  ["cap", ["sync"]],
]) {
  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env,
      shell: process.platform === "win32",
      stdio: "inherit",
    });

    child.on("error", reject);
    child.on("close", (code) => resolve(code ?? 1));
  });

  if (exitCode !== 0) process.exit(exitCode);
}
