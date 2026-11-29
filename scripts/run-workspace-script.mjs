import { spawn } from 'node:child_process';

const [workspace, script] = process.argv.slice(2);

if (!workspace || !script) {
  console.error('Uso: node scripts/run-workspace-script.mjs <workspace> <script>');
  process.exit(1);
}

if (!/^@[a-z0-9-]+\/[a-z0-9-]+$/u.test(workspace) || !/^[a-z0-9:-]+$/u.test(script)) {
  console.error('Workspace ou script inválido.');
  process.exit(1);
}

const isWindows = process.platform === 'win32';
const command = isWindows ? (process.env.ComSpec ?? 'cmd.exe') : 'npm';
const args = isWindows
  ? ['/d', '/s', '/c', `npm.cmd run ${script} --workspace ${workspace}`]
  : ['run', script, '--workspace', workspace];
const child = spawn(command, args, { stdio: 'inherit', env: process.env });

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exitCode = code ?? 1;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
