import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? (process.env.ComSpec ?? 'cmd.exe') : 'npm';
const npmArgs = (script) =>
  isWindows ? ['/d', '/s', '/c', `npm.cmd run ${script}`] : ['run', script];
const children = [
  spawn(npmCommand, npmArgs('dev:api'), { stdio: 'inherit' }),
  spawn(npmCommand, npmArgs('dev:web'), { stdio: 'inherit' }),
];

let shuttingDown = false;
const stop = (signal = 'SIGTERM') => {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) child.kill(signal);
};

for (const child of children) {
  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0) {
      stop();
      process.exitCode = code ?? 1;
    }
  });
}

process.on('SIGINT', () => stop('SIGINT'));
process.on('SIGTERM', () => stop('SIGTERM'));
